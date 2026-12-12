'use client';

import { createClient } from '@/utils/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useRegion } from '@/lib/i18n/LanguageContext';

// Interesse-nøkler. Vises kun hvis landpakken har showInterests = true.
const INTEREST_KEYS = ['sales', 'recruiting', 'courses', 'cooperation'] as const;

export default function RegisterPage() {
  const { t } = useRegion();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          {t('register.loading')}
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const { t, region } = useRegion();
  const reg = region.registration;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [role, setRole] = useState<'beekeeper' | 'tenant'>(
    reg.accountTypes[0] ?? 'beekeeper'
  );

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    address: '',
    postalCode: '',
    city: '',
    phoneNumber: '',
    referralCode: '',
    isNorgesBirokterlagMember: false,
    memberNumber: '',
    localAssociation: '',
    isLekHonningMember: false,
    interests: [] as string[],
    beekeepingType: 'hobby', // 'hobby' eller 'business'
    companyName: '',
    orgNumber: '',
    companyBankAccount: '',
    companyAddress: '',
    privateBankAccount: ''
  });

  // Check for referral code in URL
  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      setFormData(prev => ({ ...prev, referralCode: ref }));
    }
  }, [searchParams]);

  // Check if already logged in
  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        router.push('/dashboard');
      }
    };
    checkUser();
  }, []);

  // Auto-fetch City based on Postal Code (only for landpakker som støtter det)
  useEffect(() => {
    if (!reg.postalCityLookup) return;
    const fetchCity = async () => {
      if (formData.postalCode.length === 4) {
        try {
          const response = await fetch(`https://api.bring.com/shippingguide/api/postalCode.json?clientUrl=lek-biensvokter&pnr=${formData.postalCode}`);
          if (response.ok) {
            const data = await response.json();
            if (data.valid) {
              setFormData(prev => ({ ...prev, city: data.result }));
            }
          }
        } catch (err) {
          console.error('Failed to fetch city', err);
        }
      }
    };

    const timeoutId = setTimeout(fetchCity, 500); // Debounce
    return () => clearTimeout(timeoutId);
  }, [formData.postalCode, reg.postalCityLookup]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleInterestChange = (interest: string) => {
    setFormData(prev => {
      const interests = prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
  };

  const validateForm = () => {
    const missing =
      !formData.email ||
      !formData.password ||
      !formData.fullName ||
      !formData.address ||
      !formData.city ||
      !formData.phoneNumber ||
      (reg.showPostalCode && !formData.postalCode);
    if (missing) {
      setError(t('register.error.required'));
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError(t('register.error.passwordMismatch'));
      return false;
    }
    if (formData.password.length < 6) {
      setError(t('register.error.passwordTooShort'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
      // 1. Sign Up User
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName,
          },
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // 2. Create Profile – kun felt som gjelder for denne landpakken.
        const profile: Record<string, unknown> = {
          id: authData.user.id,
          role: role,
          full_name: formData.fullName,
          address: formData.address,
          postal_code: reg.showPostalCode ? formData.postalCode : null,
          city: formData.city,
          phone_number: formData.phoneNumber,
        };

        if (reg.showMembership) {
          profile.is_norges_birokterlag_member = formData.isNorgesBirokterlagMember;
          profile.member_number = formData.memberNumber || null;
          profile.local_association = formData.localAssociation || null;
          profile.is_lek_honning_member = formData.isLekHonningMember;
        }

        if (reg.showInterests) {
          profile.interests = formData.interests;
        }

        if (reg.showEconomy) {
          profile.beekeeping_type = formData.beekeepingType;
          profile.company_name = formData.companyName || null;
          profile.org_number = formData.orgNumber || null;
          profile.company_bank_account = formData.companyBankAccount || null;
          profile.company_address = formData.companyAddress || null;
          profile.private_bank_account = formData.privateBankAccount || null;
        }

        const { error: profileError } = await supabase
          .from('profiles')
          .insert(profile);

        if (profileError) {
          console.error('Profile creation failed:', profileError);
          // Don't throw here, let the user proceed but maybe warn?
          // Actually, if profile fails, dashboard might look empty.
          // But auth worked. We should redirect.
        }

        // Use hard navigation to ensure clean state
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-honey-50 to-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center text-honey-600 hover:text-honey-700 mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> {t('register.backToHome')}
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{t('register.title')}</h1>
          <p className="mt-2 text-gray-600">{t('register.subtitle')}</p>
        </div>

        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-honey-100">
          <form onSubmit={handleSubmit} className="p-8 space-y-8">

            {/* Account Type Toggle */}
            {reg.accountTypes.length > 1 && (
              <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
                {reg.accountTypes.includes('beekeeper') && (
                  <button
                    type="button"
                    onClick={() => setRole('beekeeper')}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                      role === 'beekeeper'
                        ? 'bg-white text-orange-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {t('register.role.beekeeper')}
                  </button>
                )}
                {reg.accountTypes.includes('tenant') && (
                  <button
                    type="button"
                    onClick={() => setRole('tenant')}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                      role === 'tenant'
                        ? 'bg-white text-green-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {t('register.role.tenant')}
                  </button>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                {error}
              </div>
            )}

            {/* Section 1: Basic Info & Login */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 border-b pb-2">{t('register.section1')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.fullName')} *</label>
                  <input
                    required
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.fullNamePlaceholder')}
                  />
                </div>

                {/* Referral Code */}
                {reg.showReferralCode && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-honey-700 mb-1 flex items-center gap-2">
                      {t('register.referralTitle')}
                      <span className="text-xs font-normal text-gray-500">{t('register.optional')}</span>
                    </label>
                    <input
                      type="text"
                      name="referralCode"
                      value={formData.referralCode}
                      onChange={(e) => setFormData(prev => ({ ...prev, referralCode: e.target.value.toUpperCase() }))}
                      className="w-full px-4 py-2 border border-honey-200 bg-honey-50/50 rounded-lg focus:ring-honey-500 focus:border-honey-500 placeholder-gray-400 font-mono tracking-wider"
                      placeholder={t('register.referralPlaceholder')}
                      maxLength={8}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {t('register.referralHelp')}
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.email')} *</label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.emailPlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.phone')} *</label>
                  <input
                    required
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.phonePlaceholder')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.password')} *</label>
                  <input
                    required
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.passwordPlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.confirmPassword')} *</label>
                  <input
                    required
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.confirmPasswordPlaceholder')}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.address')} *</label>
                  <input
                    required
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.addressPlaceholder')}
                  />
                </div>
                {reg.showPostalCode && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.postalCode')} *</label>
                    <input
                      required
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                      placeholder="0001"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.city')} *</label>
                  <input
                    required
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none transition-all"
                    placeholder={t('register.cityPlaceholder')}
                  />
                </div>
              </div>
            </div>

            {role === 'beekeeper' && (reg.showMembership || reg.showInterests || reg.showEconomy) && (
              <>
                {/* Section 2: Membership & Interests (Optional) */}
                {(reg.showMembership || reg.showInterests) && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-semibold text-gray-900 border-b pb-2">{t('register.section2')}</h2>

                    <div className="space-y-4">
                      {reg.showMembership && (
                        <>
                          <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                            <input
                              type="checkbox"
                              id="nbk"
                              name="isNorgesBirokterlagMember"
                              checked={formData.isNorgesBirokterlagMember}
                              onChange={handleCheckboxChange}
                              className="mt-1 w-5 h-5 text-honey-600 rounded focus:ring-honey-500 border-gray-300"
                            />
                            <div className="flex-1">
                              <label htmlFor="nbk" className="font-medium text-gray-900 block">{t('register.nbkMember')}</label>
                              {formData.isNorgesBirokterlagMember && (
                                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                  <input
                                    name="memberNumber"
                                    value={formData.memberNumber}
                                    onChange={handleChange}
                                    placeholder={t('register.memberNumberPlaceholder')}
                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-honey-500 outline-none"
                                  />
                                  <input
                                    name="localAssociation"
                                    value={formData.localAssociation}
                                    onChange={handleChange}
                                    placeholder={t('register.localAssociationPlaceholder')}
                                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-honey-500 outline-none"
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                            <input
                              type="checkbox"
                              id="lek"
                              name="isLekHonningMember"
                              checked={formData.isLekHonningMember}
                              onChange={handleCheckboxChange}
                              className="w-5 h-5 text-honey-600 rounded focus:ring-honey-500 border-gray-300"
                            />
                            <label htmlFor="lek" className="font-medium text-gray-900">{t('register.lekMember')}</label>
                          </div>
                        </>
                      )}

                      {reg.showInterests && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">{t('register.interestsTitle')}</label>
                          <div className="flex flex-wrap gap-3">
                            {INTEREST_KEYS.map((interestKey) => (
                              <button
                                key={interestKey}
                                type="button"
                                onClick={() => handleInterestChange(interestKey)}
                                className={`px-4 py-2 rounded-full border transition-all ${
                                  formData.interests.includes(interestKey)
                                    ? 'bg-honey-100 border-honey-500 text-honey-700 font-medium'
                                    : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                                }`}
                              >
                                {t(`register.interest.${interestKey}`)} {formData.interests.includes(interestKey) && '✓'}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Section 3: Economy & Business (Optional) */}
                {reg.showEconomy && (
                  <div className="space-y-6">
                    <h2 className="text-xl font-semibold text-gray-900 border-b pb-2">{t('register.section3')}</h2>

                    <div className="flex gap-6 mb-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="beekeepingType"
                          value="hobby"
                          checked={formData.beekeepingType === 'hobby'}
                          onChange={handleChange}
                          className="w-5 h-5 text-honey-600 focus:ring-honey-500 border-gray-300"
                        />
                        <span className="font-medium text-gray-900">{t('register.hobby')}</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="beekeepingType"
                          value="business"
                          checked={formData.beekeepingType === 'business'}
                          onChange={handleChange}
                          className="w-5 h-5 text-honey-600 focus:ring-honey-500 border-gray-300"
                        />
                        <span className="font-medium text-gray-900">{t('register.business')}</span>
                      </label>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.privateAccount')}</label>
                        <input
                          name="privateBankAccount"
                          value={formData.privateBankAccount}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-honey-500 focus:border-transparent outline-none"
                          placeholder={t('register.privateAccountPlaceholder')}
                        />
                      </div>

                      {formData.beekeepingType === 'business' && (
                        <div className="bg-honey-50 p-6 rounded-xl border border-honey-100 space-y-4 animate-in fade-in">
                          <h3 className="font-medium text-honey-900">{t('register.companyInfo')}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.companyName')}</label>
                              <input
                                name="companyName"
                                value={formData.companyName}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-honey-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.orgNumber')}</label>
                              <input
                                name="orgNumber"
                                value={formData.orgNumber}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-honey-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.companyAccount')}</label>
                              <input
                                name="companyBankAccount"
                                value={formData.companyBankAccount}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-honey-500 outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">{t('register.companyAddress')}</label>
                              <input
                                name="companyAddress"
                                value={formData.companyAddress}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-honey-500 outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="pt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-honey-500 hover:bg-honey-600 text-white font-bold py-4 rounded-xl shadow-lg transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
              >
                {loading ? t('register.submitting') : t('register.submit')}
              </button>
            </div>

            <p className="text-center text-sm text-gray-500">
              {t('register.haveAccount')} <Link href="/login" className="text-honey-600 font-medium hover:underline">{t('register.loginHere')}</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
