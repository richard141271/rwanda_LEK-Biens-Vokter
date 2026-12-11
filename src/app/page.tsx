'use client';

import Link from "next/link";
import { ArrowRight, Zap, ShieldCheck, CheckCircle, Heart, Users, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRegion } from "@/lib/i18n/LanguageContext";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const supabase = createClient();
  const { t, region } = useRegion();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    checkUser();
  }, []);

  return (
    <main className="min-h-screen flex flex-col relative bg-white">
      {/* Navbar */}
      <nav className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center max-w-6xl mx-auto z-10">
        <div className="font-bold text-xl text-gray-900 flex items-center gap-2">
          <img src="/icon.png" alt="Logo" className="w-8 h-8 rounded-full" /> {t('app.title')}
        </div>

        <div className="flex items-center gap-6">
            {user ? (
              <Link 
                href="/dashboard"
                className="text-gray-900 font-medium hover:text-orange-600 transition-colors"
              >
                {t('landing.nav.goToMyPage')}
              </Link>
            ) : (
              <Link 
                href="/signin"
                className="text-gray-900 font-medium hover:text-orange-600 transition-colors"
              >
                {t('landing.nav.login')}
              </Link>
            )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-honey-100 to-white pt-32 pb-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            {t('landing.hero.title1')} <br/>
            <span className="text-orange-600">{t('landing.hero.title2')}</span>
          </h1>
          <p className="text-xl text-gray-700 mb-12 max-w-2xl mx-auto leading-relaxed">
            {t('landing.hero.subtitle')}
          </p>
        </div>
      </section>

      {/* Segmentation Section - The 3 Cards */}
      <section className="pb-24 px-4 -mt-10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          
          {/* Card 1: VarroaScan */}
          <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group">
            <div className="h-48 bg-green-50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1587049352846-4a222e784d38?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80')] bg-cover bg-center opacity-20 group-hover:scale-105 transition-transform duration-500"></div>
                <Heart className="w-16 h-16 text-green-600 relative z-10" />
            </div>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">{t('landing.card1.title')}</h2>
              <p className="text-gray-600 mb-6 min-h-[80px]">
                {t('landing.card1.desc')}
              </p>
              <Link 
                href="/signin"
                className="w-full block text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
              >
                {t('landing.card1.cta')}
              </Link>
            </div>
          </div>

          {/* Card 2: Birøkter */}
          <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group relative transform md:-translate-y-8">
            <div className="absolute top-0 right-0 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg z-20">
              {t('landing.popular')}
            </div>
            <div className="h-48 bg-orange-50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1621260768407-5b72225301a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80')] bg-cover bg-center opacity-20 group-hover:scale-105 transition-transform duration-500"></div>
                <Zap className="w-16 h-16 text-orange-600 relative z-10" />
            </div>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">{t('landing.card2.title')}</h2>
              <p className="text-gray-600 mb-6 min-h-[80px]">
                {t('landing.card2.desc')}
              </p>
              <div className="flex gap-3">
                <Link 
                  href="/signin"
                  className="flex-1 text-center bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 px-4 rounded-xl transition-colors"
                >
                  {t('landing.card2.login')}
                </Link>
                <Link 
                  href="/register"
                  className="flex-1 text-center bg-white border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-bold py-3 px-4 rounded-xl transition-colors"
                >
                  {t('landing.card2.register')}
                </Link>
              </div>
            </div>
          </div>

          {/* Card 3: Myndighet (region-avhengig) */}
          <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group">
            <div className="h-48 bg-blue-50 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-900/5 group-hover:scale-105 transition-transform duration-500"></div>
                <ShieldCheck className="w-16 h-16 text-blue-600 relative z-10" />
            </div>
            <div className="p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">{region.authorities[0]?.name}</h2>
              <p className="text-gray-600 mb-6 min-h-[80px]">
                {t('landing.card3.desc')}
              </p>
              <Link 
                href="/signin"
                className="w-full block text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-colors"
              >
                {t('landing.card3.cta')}
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Feature Highlight Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('landing.why.title')}</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t('landing.why.subtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 text-orange-600">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('landing.why.handsfree.title')}</h3>
              <p className="text-sm text-gray-600">{t('landing.why.handsfree.desc')}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 text-green-600">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('landing.why.welfare.title')}</h3>
              <p className="text-sm text-gray-600">{t('landing.why.welfare.desc')}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-blue-600">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('landing.why.traceability.title')}</h3>
              <p className="text-sm text-gray-600">{t('landing.why.traceability.desc')}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 text-purple-600">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">{t('landing.why.community.title')}</h3>
              <p className="text-sm text-gray-600">{t('landing.why.community.desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <img src="/icon.png" alt="Logo" className="w-10 h-10 rounded-full border-2 border-white/20" />
            <span className="font-bold text-xl">{t('app.title')}</span>
          </div>
          <div className="text-gray-400 text-sm">
            © {new Date().getFullYear()} AI Innovate AS. {t('landing.footer.rights')}
          </div>
        </div>
      </footer>
    </main>
  );
}
