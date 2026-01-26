import { NextResponse } from 'next/server'
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase-server'
import { createErrorResponse } from '@/lib/error-handling'

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()
    
    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      const { response } = createErrorResponse('Authentication required', 401, 'auth')
      return response
    }

    // Ensure user exists in our users table (sync with auth.users)
    // Use admin client to bypass RLS for this operation
    const supabaseAdmin = createSupabaseAdminClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabaseAdmin.from('users') as any).upsert({
      id: user.id,
      email: user.email!,
    }, {
      onConflict: 'id'
    })

    // Check if user has any baby profiles - use admin client and don't use .single()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: babyAccessList, error: accessError } = await (supabaseAdmin
      .from('baby_access') as any)
      .select(`
        baby_id,
        babies (
          id,
          name,
          birth_date,
          feeding_type,
          created_at
        )
      `)
      .eq('user_id', user.id)
      .limit(1)

    if (accessError) {
      console.error('Baby profile GET - access error:', accessError)
      throw accessError
    }

    if (!babyAccessList || babyAccessList.length === 0) {
      // No baby profile found
      return NextResponse.json(
        { error: 'No baby profile found' },
        { status: 404 }
      )
    }

    // Return the first baby profile
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const babyAccess = babyAccessList[0] as any
    return NextResponse.json({
      baby: babyAccess.babies,
      hasProfile: true
    })

  } catch (error) {
    console.error('Baby profile GET - error:', error)
    const { response } = createErrorResponse(error, 500, 'baby-setup')
    return response
  }
}