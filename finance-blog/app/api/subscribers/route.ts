import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { isAdminAuthenticated } from '@/lib/auth'

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const format = searchParams.get('format') // 'csv' for download

  const { data, error } = await getSupabaseAdmin()
    .from('subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (format === 'csv') {
    const header = 'email,name,subscribed_at,active\n'
    const rows = (data || [])
      .map(s => `${s.email},${s.name || ''},${s.subscribed_at},${s.active}`)
      .join('\n')
    return new NextResponse(header + rows, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    })
  }

  return NextResponse.json({ subscribers: data || [], total: data?.length || 0 })
}
