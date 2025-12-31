import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { DatabaseService } from '@/lib/database'

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient()
    
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const reassurances = await DatabaseService.getReassurancesForUser(user.id, 50)

    return NextResponse.json({ reassurances })
  } catch (error) {
    console.error('Error fetching reassurance history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reassurance history' },
      { status: 500 }
    )
  }
}
