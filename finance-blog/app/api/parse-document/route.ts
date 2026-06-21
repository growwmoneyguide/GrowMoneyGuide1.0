import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/auth'
import { sanitizeToSchema, textToSchemaHtml } from '@/lib/contentSchema'

export const runtime = 'nodejs' // mammoth/pdf-parse need Node APIs, not the Edge runtime
export const maxDuration = 30

const MAX_SIZE = 10 * 1024 * 1024 // 10MB — generous for a single article's source doc

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File must be under 10MB' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const name = file.name.toLowerCase()

    let rawHtml: string
    let warning: string | undefined

    if (name.endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const mammoth = (await import('mammoth')).default
      const result = await mammoth.convertToHtml({ buffer })
      rawHtml = result.value
      if (result.messages?.length) {
        // mammoth reports things like "unsupported image type" — surface as a soft warning,
        // not a hard failure, since the rest of the doc still converts fine.
        const notable = result.messages.filter(m => m.type === 'warning')
        if (notable.length > 0) warning = `Imported with ${notable.length} minor formatting note(s) — review the result below.`
      }
    } else if (name.endsWith('.pdf') || file.type === 'application/pdf') {
      // pdf-parse extracts plain text only — PDFs don't have a reliable structural
      // markup to recover headings/bold/etc. from, so we paragraph-wrap the text.
      const pdfParse = (await import('pdf-parse')).default
      const result = await pdfParse(buffer)
      rawHtml = textToSchemaHtml(result.text)
      warning = 'PDFs are imported as plain text — headings, bold, and images are not preserved. You may want to reformat using the toolbar after import.'
    } else if (name.endsWith('.txt') || file.type === 'text/plain') {
      const text = buffer.toString('utf-8')
      rawHtml = textToSchemaHtml(text)
    } else {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload a .docx, .pdf, or .txt file.' },
        { status: 400 }
      )
    }

    // Every path above funnels through the same schema sanitizer, so regardless
    // of source format, only tags the site's stylesheet actually supports reach
    // the database — this is what stops the design from ever breaking.
    const html = sanitizeToSchema(rawHtml)

    if (!html || html.replace(/<[^>]+>/g, '').trim().length === 0) {
      return NextResponse.json({ error: 'Could not extract any readable content from this file.' }, { status: 422 })
    }

    return NextResponse.json({ html, warning })
  } catch (err) {
    console.error('[parse-document]', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to parse document' },
      { status: 500 }
    )
  }
}
