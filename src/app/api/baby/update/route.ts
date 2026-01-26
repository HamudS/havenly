import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase-server'
import { applySecurityHeaders } from '@/lib/security'
import { createErrorResponse } from '@/lib/error-handling'

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createSupabaseServerClient()
    const supabaseAdmin = createSupabaseAdminClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      const { response } = createErrorResponse('Authentication required', 401, 'auth')
      return applySecurityHeaders(response)
    }

    const body = await request.json()
    const { babyId, name, feedingType } = body

    if (!babyId) {
      const { response } = createErrorResponse('Baby ID is required', 400, 'baby-setup')
      return applySecurityHeaders(response)
    }

    // Verify user has access to this baby
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: access } = await (supabaseAdmin.from('baby_access') as any)
      .select('id')
      .eq('baby_id', babyId)
      .eq('user_id', user.id)
      .single()

    if (!access) {
      const { response } = createErrorResponse('You do not have access to this baby profile', 403, 'baby-setup')
      return applySecurityHeaders(response)
    }

    // Update the baby profile
    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (feedingType !== undefined) updateData.feeding_type = feedingType

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: updatedBaby, error: updateError } = await (supabaseAdmin.from('babies') as any)
      .update(updateData)
      .eq('id', babyId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating baby profile:', updateError)
      const { response } = createErrorResponse('Failed to update baby profile', 500, 'baby-setup')
      return applySecurityHeaders(response)
    }

    return applySecurityHeaders(
      NextResponse.json({
        success: true,
        baby: updatedBaby
      })
    )

  } catch (error) {
    console.error('Error in baby update:', error)
    const { response } = createErrorResponse(error, 500, 'baby-setup')
    return applySecurityHeaders(response)
  }
}
