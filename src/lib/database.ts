import { createSupabaseServerClient, createSupabaseAdminClient } from './supabase-server'
import {
  transformDatabaseRowToBabyProfile,
  transformDatabaseRowToEventLog,
  transformDatabaseRowToUser,
  transformDatabaseRowToBabyAccess,
  validateBabyProfileInput,
  validateEventLogInput,
} from './validation'
import type {
  BabyProfile,
  BabyProfileInput,
  EventLog,
  EventLogInput,
  User,
  BabyAccess,
  SavedReassurance,
  SavedReassuranceInput
} from '@/types'

// Database service class for Havenly MVP
// Uses server-side Supabase client for API routes
export class DatabaseService {
  // Helper to get supabase client (with RLS)
  private static async getClient() {
    return await createSupabaseServerClient()
  }
  
  // Helper to get admin client (bypasses RLS)
  private static getAdminClient() {
    return createSupabaseAdminClient()
  }
  // User operations
  static async createUser(userData: { id: string; email: string }): Promise<User | null> {
    const supabase = await this.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('users') as any)
      .insert(userData)
      .select()
      .single()

    if (error) {
      console.error('Error creating user:', error)
      return null
    }

    return transformDatabaseRowToUser(data)
  }

  static async getUserById(id: string): Promise<User | null> {
    const supabase = await this.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('users') as any)
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching user:', error)
      return null
    }

    return transformDatabaseRowToUser(data)
  }

  static async updateUserLastSignIn(id: string): Promise<boolean> {
    const supabase = await this.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('users') as any)
      .update({ last_sign_in: new Date().toISOString() })
      .eq('id', id)

    if (error) {
      console.error('Error updating user last sign in:', error)
      return false
    }

    return true
  }

  // Baby profile operations
  static async createBabyProfile(
    babyData: BabyProfileInput,
    userId: string
  ): Promise<{ baby: BabyProfile; access: BabyAccess } | null> {
    const supabase = await this.getClient()
    
    // Validate input
    const validation = validateBabyProfileInput(babyData)
    if (!validation.success) {
      console.error('Invalid baby profile data:', validation.error)
      return null
    }

    // Create baby profile
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: babyData_db, error: babyError } = await (supabase.from('babies') as any)
      .insert({
        name: babyData.name,
        birth_date: babyData.birthDate.toISOString().split('T')[0],
        feeding_type: babyData.feedingType
      })
      .select()
      .single()

    if (babyError) {
      console.error('Error creating baby profile:', babyError)
      return null
    }

    // Create baby access record
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: accessData, error: accessError } = await (supabase.from('baby_access') as any)
      .insert({
        baby_id: babyData_db.id,
        user_id: userId,
        role: 'parent'
      })
      .select()
      .single()

    if (accessError) {
      console.error('Error creating baby access:', accessError)
      return null
    }

    return {
      baby: transformDatabaseRowToBabyProfile(babyData_db),
      access: transformDatabaseRowToBabyAccess(accessData)
    }
  }

  static async getBabyProfilesForUser(userId: string): Promise<BabyProfile[]> {
    // Use admin client to bypass RLS infinite recursion issue
    const supabase = this.getAdminClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('babies') as any)
      .select(`
        *,
        baby_access!inner(user_id)
      `)
      .eq('baby_access.user_id', userId)

    if (error) {
      console.error('Error fetching baby profiles:', error)
      return []
    }

    return data.map(transformDatabaseRowToBabyProfile)
  }

  static async getBabyProfileById(babyId: string, userId: string): Promise<BabyProfile | null> {
    const supabase = await this.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('babies') as any)
      .select(`
        *,
        baby_access!inner(user_id)
      `)
      .eq('id', babyId)
      .eq('baby_access.user_id', userId)
      .single()

    if (error) {
      console.error('Error fetching baby profile:', error)
      return null
    }

    return transformDatabaseRowToBabyProfile(data)
  }

  static async updateBabyProfile(
    babyId: string,
    userId: string,
    updates: Partial<BabyProfileInput>
  ): Promise<BabyProfile | null> {
    const supabase = await this.getClient()
    
    // Check access first
    const hasAccess = await this.checkBabyAccess(babyId, userId)
    if (!hasAccess) {
      console.error('User does not have access to baby profile')
      return null
    }

    const updateData: any = {}
    if (updates.name !== undefined) updateData.name = updates.name
    if (updates.birthDate) updateData.birth_date = updates.birthDate.toISOString().split('T')[0]
    if (updates.feedingType) updateData.feeding_type = updates.feedingType

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('babies') as any)
      .update(updateData)
      .eq('id', babyId)
      .select()
      .single()

    if (error) {
      console.error('Error updating baby profile:', error)
      return null
    }

    return transformDatabaseRowToBabyProfile(data)
  }

  // Event logging operations
  static async createEvent(eventData: EventLogInput): Promise<EventLog | null> {
    const supabase = await this.getClient()
    
    // Validate input
    const validation = validateEventLogInput(eventData)
    if (!validation.success) {
      console.error('Invalid event data:', validation.error)
      return null
    }

    // Check access
    const hasAccess = await this.checkBabyAccess(eventData.babyId, eventData.userId)
    if (!hasAccess) {
      console.error('User does not have access to baby profile')
      return null
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('events') as any)
      .insert({
        baby_id: eventData.babyId,
        user_id: eventData.userId,
        event_type: eventData.type,
        timestamp: eventData.timestamp?.toISOString() || new Date().toISOString(),
        duration_minutes: eventData.duration,
        metadata: eventData.metadata
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating event:', error)
      return null
    }

    return transformDatabaseRowToEventLog(data)
  }

  static async getEventsForBaby(
    babyId: string,
    userId: string,
    limit?: number,
    startDate?: Date,
    endDate?: Date
  ): Promise<EventLog[]> {
    // Use admin client to bypass RLS
    const supabase = this.getAdminClient()
    
    // Check access
    const hasAccess = await this.checkBabyAccess(babyId, userId)
    if (!hasAccess) {
      console.error('User does not have access to baby profile')
      return []
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query = (supabase.from('events') as any)
      .select('*')
      .eq('baby_id', babyId)
      .order('timestamp', { ascending: false })

    if (startDate) {
      query = query.gte('timestamp', startDate.toISOString())
    }

    if (endDate) {
      query = query.lte('timestamp', endDate.toISOString())
    }

    if (limit) {
      query = query.limit(limit)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching events:', error)
      return []
    }

    return data.map(transformDatabaseRowToEventLog)
  }

  static async getActiveNapForBaby(babyId: string, userId: string): Promise<EventLog | null> {
    // Use admin client to bypass RLS for consistent reads (same as getEventsForBaby)
    const supabase = this.getAdminClient()
    
    // Check access
    const hasAccess = await this.checkBabyAccess(babyId, userId)
    if (!hasAccess) {
      return null
    }

    // Find the most recent nap_start without a corresponding nap_end
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: napStarts, error: startError } = await (supabase.from('events') as any)
      .select('*')
      .eq('baby_id', babyId)
      .eq('event_type', 'nap_start')
      .order('timestamp', { ascending: false })
      .limit(1)

    if (startError || !napStarts || napStarts.length === 0) {
      return null
    }

    const latestNapStart = napStarts[0]

    // Check if there's a nap_end after this nap_start
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: napEnds, error: endError } = await (supabase.from('events') as any)
      .select('*')
      .eq('baby_id', babyId)
      .eq('event_type', 'nap_end')
      .gt('timestamp', latestNapStart.timestamp)
      .order('timestamp', { ascending: false })
      .limit(1)

    if (endError) {
      return null
    }

    // If no nap_end found after the latest nap_start, the nap is still active
    if (!napEnds || napEnds.length === 0) {
      return transformDatabaseRowToEventLog(latestNapStart)
    }

    return null
  }

  // Baby access operations
  static async checkBabyAccess(babyId: string, userId: string): Promise<boolean> {
    // Use admin client to bypass RLS infinite recursion issue
    const supabase = this.getAdminClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('baby_access') as any)
      .select('id')
      .eq('baby_id', babyId)
      .eq('user_id', userId)
      .single()

    return !error && !!data
  }

  static async shareBabyAccess(
    babyId: string,
    ownerUserId: string,
    newUserEmail: string,
    role: 'parent' | 'caregiver' = 'parent'
  ): Promise<BabyAccess | null> {
    const supabase = await this.getClient()
    
    // Check if owner has access
    const hasAccess = await this.checkBabyAccess(babyId, ownerUserId)
    if (!hasAccess) {
      console.error('Owner does not have access to baby profile')
      return null
    }

    // Find user by email
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: userData, error: userError } = await (supabase.from('users') as any)
      .select('id')
      .eq('email', newUserEmail)
      .single()

    if (userError || !userData) {
      console.error('User not found:', newUserEmail)
      return null
    }

    // Create access record
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('baby_access') as any)
      .insert({
        baby_id: babyId,
        user_id: userData.id,
        role
      })
      .select()
      .single()

    if (error) {
      console.error('Error sharing baby access:', error)
      return null
    }

    return transformDatabaseRowToBabyAccess(data)
  }

  // Reassurance metadata operations
  static async createReassuranceMetadata(
    babyId: string,
    userId: string,
    inputHash: string
  ): Promise<boolean> {
    const supabase = await this.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('reassurance_metadata') as any)
      .insert({
        baby_id: babyId,
        user_id: userId,
        input_hash: inputHash
      })

    if (error) {
      console.error('Error creating reassurance metadata:', error)
      return false
    }

    return true
  }

  static async checkReassuranceExists(
    babyId: string,
    inputHash: string
  ): Promise<boolean> {
    const supabase = await this.getClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('reassurance_metadata') as any)
      .select('id')
      .eq('baby_id', babyId)
      .eq('input_hash', inputHash)
      .single()

    return !error && !!data
  }

  // Saved reassurance operations
  static async saveReassurance(input: SavedReassuranceInput): Promise<SavedReassurance | null> {
    const supabase = await this.getClient()
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('saved_reassurances') as any)
      .insert({
        baby_id: input.babyId,
        user_id: input.userId,
        reassurance: input.reassurance,
        explanation: input.explanation,
        suggestion_title: input.suggestionTitle,
        suggestion_description: input.suggestionDescription,
        baby_age_weeks: input.babyAgeWeeks,
        feeding_type: input.feedingType,
        feeds_last_24h: input.feedsLast24h,
        naps_last_24h: input.napsLast24h,
        cries_last_24h: input.criesLast24h
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving reassurance:', error)
      return null
    }

    return {
      id: data.id,
      babyId: data.baby_id,
      userId: data.user_id,
      reassurance: data.reassurance,
      explanation: data.explanation,
      suggestionTitle: data.suggestion_title,
      suggestionDescription: data.suggestion_description,
      babyAgeWeeks: data.baby_age_weeks,
      feedingType: data.feeding_type,
      feedsLast24h: data.feeds_last_24h,
      napsLast24h: data.naps_last_24h,
      criesLast24h: data.cries_last_24h,
      createdAt: new Date(data.created_at)
    }
  }

  static async getReassurancesForUser(
    userId: string,
    limit: number = 50
  ): Promise<SavedReassurance[]> {
    const supabase = this.getAdminClient()
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('saved_reassurances') as any)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching reassurances:', error)
      return []
    }

    return data.map((row: any) => ({
      id: row.id,
      babyId: row.baby_id,
      userId: row.user_id,
      reassurance: row.reassurance,
      explanation: row.explanation,
      suggestionTitle: row.suggestion_title,
      suggestionDescription: row.suggestion_description,
      babyAgeWeeks: row.baby_age_weeks,
      feedingType: row.feeding_type,
      feedsLast24h: row.feeds_last_24h,
      napsLast24h: row.naps_last_24h,
      criesLast24h: row.cries_last_24h,
      createdAt: new Date(row.created_at)
    }))
  }

  static async getReassuranceById(
    id: string,
    userId: string
  ): Promise<SavedReassurance | null> {
    const supabase = await this.getClient()
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.from('saved_reassurances') as any)
      .select('*')
      .eq('id', id)
      .eq('user_id', userId)
      .single()

    if (error) {
      console.error('Error fetching reassurance:', error)
      return null
    }

    return {
      id: data.id,
      babyId: data.baby_id,
      userId: data.user_id,
      reassurance: data.reassurance,
      explanation: data.explanation,
      suggestionTitle: data.suggestion_title,
      suggestionDescription: data.suggestion_description,
      babyAgeWeeks: data.baby_age_weeks,
      feedingType: data.feeding_type,
      feedsLast24h: data.feeds_last_24h,
      napsLast24h: data.naps_last_24h,
      criesLast24h: data.cries_last_24h,
      createdAt: new Date(data.created_at)
    }
  }
}