'use client';

// Enkel tilbakemeldingsside for brukere i felt (§9.2).
// Teksten sendes til /api/feedback som auto-oversetter til norsk og lagrer.
import { useState } from 'react';
import { useRegion } from '@/lib/i18n/LanguageContext';
import { Send, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function FeedbackPage() {
  const { t, regionCode } = useRegion();
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const submit = async () => {
    if (!text.trim()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, region_code: regionCode }),
      });
      if (!res.ok) throw new Error('failed');
      setStatus('done');
      setText('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-xl mx-auto pb-24">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/settings" className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <h1 className="text-xl font-bold text-gray-900">{t('feedback.title')}</h1>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder="Skriv din tilbakemelding / Andika ibitekerezo byawe"
        className="w-full border border-gray-200 rounded-xl p-3 focus:ring-2 focus:ring-honey-400 outline-none"
      />

      <button
        onClick={submit}
        disabled={status === 'sending'}
        className="mt-3 flex items-center gap-2 bg-honey-500 hover:bg-honey-600 text-black font-bold py-2 px-5 rounded-lg disabled:opacity-50"
      >
        <Send className="w-4 h-4" />
        {t('feedback.submit')}
      </button>

      {status === 'done' && (
        <p className="mt-3 text-sm text-green-600">Takk! / Murakoze!</p>
      )}
      {status === 'error' && (
        <p className="mt-3 text-sm text-red-600">Noe gikk galt. Prøv igjen.</p>
      )}
    </div>
  );
}
