'use client';

// Enkelt adminpanel (SPEC §9): KUN brukeradmin + tilbakemeldinger med norsk oversettelse.
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { useRegion } from '@/lib/i18n/LanguageContext';
import { Users, MessageSquare, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SimpleAdminPage() {
  const { regionCode } = useRegion();
  const supabase = createClient();
  const [users, setUsers] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [tab, setTab] = useState<'users' | 'feedback'>('users');
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: me } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    setIsAdmin(me?.role === 'admin');

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, created_at, is_active')
      .order('created_at', { ascending: false });
    setUsers(profiles ?? []);

    const { data: fb } = await supabase
      .from('feedback')
      .select('*')
      .eq('region_code', regionCode)
      .order('created_at', { ascending: false });
    setFeedback(fb ?? []);

    setLoading(false);
  };

  const changeRole = async (id: string, role: string) => {
    await supabase.from('profiles').update({ role }).eq('id', id);
    load();
  };

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from('profiles').update({ is_active: active }).eq('id', id);
    load();
  };

  if (loading) return <div className="p-8 text-center">Laster...</div>;

  if (!isAdmin)
    return (
      <div className="p-8 text-center text-gray-500">
        Kun administratorer har tilgang til denne siden.
      </div>
    );

  return (
    <div className="p-4 md:p-6 max-w-5xl mx-auto pb-24">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            tab === 'users' ? 'bg-honey-500 text-black' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          <Users className="w-4 h-4" /> Brukere
        </button>
        <button
          onClick={() => setTab('feedback')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            tab === 'feedback' ? 'bg-honey-500 text-black' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Tilbakemeldinger
        </button>
      </div>

      {tab === 'users' && (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {users.length === 0 && (
            <p className="p-4 text-gray-500 text-sm">Ingen brukere funnet.</p>
          )}
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4"
            >
              <div>
                <p className="font-medium text-gray-900">{u.full_name || u.email}</p>
                <p className="text-sm text-gray-500">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={u.role || 'beekeeper'}
                  onChange={(e) => changeRole(u.id, e.target.value)}
                  className="border border-gray-200 rounded-lg px-2 py-1 text-sm outline-none"
                >
                  <option value="beekeeper">Bruker</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  onClick={() => toggleActive(u.id, u.is_active === false)}
                  className={`text-sm px-3 py-1 rounded-lg font-medium ${
                    u.is_active === false
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {u.is_active === false ? 'Aktiver' : 'Deaktiver'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'feedback' && (
        <div className="space-y-3">
          {feedback.length === 0 && (
            <p className="text-gray-500 text-sm">Ingen tilbakemeldinger i denne regionen ennå.</p>
          )}
          {feedback.map((f) => (
            <div key={f.id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">
                    Original ({f.source_language || '?'})
                  </p>
                  <p className="text-gray-800 whitespace-pre-wrap">{f.original_text}</p>
                </div>
                <div className="md:border-l md:pl-4 border-gray-100">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-1">
                    Norsk (auto-oversatt)
                  </p>
                  <p className="text-gray-800 whitespace-pre-wrap">
                    {f.translated_no || '–'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
