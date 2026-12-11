// SPEC §9.2: Tar imot tilbakemelding, oppdager språk og auto-oversetter til norsk
// server-side før lagring. Norsk tekst lagres sammen med originalen.
import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { detectLanguage, translateToNorwegian } from '@/lib/i18n/translate';

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const originalText: string = (body.text ?? '').toString().trim();
  if (!originalText) {
    return NextResponse.json({ error: 'empty' }, { status: 400 });
  }

  const sourceLanguage = body.source_language ?? detectLanguage(originalText);
  const translatedNo = await translateToNorwegian(originalText, sourceLanguage);

  const { error } = await supabase.from('feedback').insert({
    user_id: user.id,
    original_text: originalText,
    translated_no: translatedNo,
    source_language: sourceLanguage,
    region_code: body.region_code ?? 'RW',
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, translated_no: translatedNo });
}
