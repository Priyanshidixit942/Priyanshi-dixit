import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookMarked,
  GraduationCap,
  Info,
  Languages,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import {
  LoginCornerStickers,
  LoginStickerBoard,
} from '../components/LoginStickerBoard';
import { SearchableSelect, type SearchableOption } from '../components/SearchableSelect';
import { getCollegesForCity } from '../data/colleges';
import {
  extractCitiesForDistrict,
  extractDistricts,
  INDIA_STATES_AND_UTS,
  loadLocationsForState,
  OTHER_OPTION,
  type IndiaLocationRecord,
} from '../data/indiaLocations';
import {
  DEMO_AUTHORITY_PROFILE,
  DEMO_STUDENT_PROFILE,
} from '../data/sampleData';
import type {
  BlockedUserRecord,
  LanguageCode,
  ThemeMode,
  UserAccount,
  UserRole,
} from '../types';
import { t } from '../utils/i18n';
import { BLOCKED_ACCOUNT_WARNING, findBlockedRecord } from '../utils/storage';

interface LoginPageProps {
  language: LanguageCode;
  theme: ThemeMode;
  blockedUsers: BlockedUserRecord[];
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onLoginSuccess: (user: UserAccount) => void;
  onResetDemoData: () => void;
}

interface LoginFormState {
  state: string;
  manualState: string;
  district: string;
  manualDistrict: string;
  city: string;
  manualCity: string;
  college: string;
  manualCollege: string;
  name: string;
  identifier: string;
  email: string;
  password: string;
}

const INITIAL_FORM: LoginFormState = {
  state: 'Uttar Pradesh',
  manualState: '',
  district: 'Mathura',
  manualDistrict: '',
  city: 'Mathura',
  manualCity: '',
  college: 'GLA University, Mathura',
  manualCollege: '',
  name: '',
  identifier: '',
  email: '',
  password: '',
};

export function LoginPage({
  language,
  theme,
  blockedUsers,
  onToggleLanguage,
  onToggleTheme,
  onLoginSuccess,
  onResetDemoData,
}: LoginPageProps) {
  const [activeTab, setActiveTab] = useState<UserRole>('student');
  const [studentForm, setStudentForm] = useState<LoginFormState>(INITIAL_FORM);
  const [authorityForm, setAuthorityForm] = useState<LoginFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string>('');
  const [recordsByState, setRecordsByState] = useState<
    Record<string, IndiaLocationRecord[]>
  >({});

  const currentForm = activeTab === 'student' ? studentForm : authorityForm;
  const setCurrentForm =
    activeTab === 'student' ? setStudentForm : setAuthorityForm;

  const isLoadingDistricts =
    Boolean(currentForm.state) &&
    currentForm.state !== OTHER_OPTION &&
    !(currentForm.state in recordsByState);

  // Lazy-load JSON records for the active state
  useEffect(() => {
    const targetState = currentForm.state;
    if (!targetState || targetState === OTHER_OPTION) return;
    if (targetState in recordsByState) return;

    let cancelled = false;
    loadLocationsForState(targetState)
      .then((records) => {
        if (!cancelled) {
          setRecordsByState((prev) =>
            targetState in prev ? prev : { ...prev, [targetState]: records }
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRecordsByState((prev) =>
            targetState in prev ? prev : { ...prev, [targetState]: [] }
          );
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentForm.state]);

  const stateOptions: SearchableOption[] = useMemo(() => {
    const sorted = [...INDIA_STATES_AND_UTS].sort((a, b) =>
      a.name.localeCompare(b.name, 'en-IN')
    );
    return sorted.map((item) => ({
      value: item.name,
      label: item.name,
      sublabel: item.kind,
    }));
  }, []);

  const currentStateRecords = useMemo(
    () => recordsByState[currentForm.state] || [],
    [recordsByState, currentForm.state]
  );

  const districtOptions: SearchableOption[] = useMemo(() => {
    if (!currentForm.state || currentForm.state === OTHER_OPTION) return [];
    return extractDistricts(currentStateRecords).map((d) => ({
      value: d,
      label: d,
    }));
  }, [currentForm.state, currentStateRecords]);

  const cityOptions: SearchableOption[] = useMemo(() => {
    if (
      !currentForm.state ||
      currentForm.state === OTHER_OPTION ||
      !currentForm.district ||
      currentForm.district === OTHER_OPTION
    ) {
      return [];
    }
    return extractCitiesForDistrict(
      currentStateRecords,
      currentForm.district
    ).map((c) => ({
      value: c.city,
      label: c.city,
      sublabel: c.type,
    }));
  }, [currentForm.state, currentForm.district, currentStateRecords]);

  const resolvedState =
    currentForm.state === OTHER_OPTION
      ? currentForm.manualState.trim()
      : currentForm.state;
  const resolvedDistrict =
    currentForm.district === OTHER_OPTION
      ? currentForm.manualDistrict.trim()
      : currentForm.district;
  const resolvedCity =
    currentForm.city === OTHER_OPTION
      ? currentForm.manualCity.trim()
      : currentForm.city;

  const collegeOptions: SearchableOption[] = useMemo(() => {
    if (!resolvedCity && !resolvedState) return [];
    return getCollegesForCity(resolvedCity, resolvedState).map((col) => ({
      value: col,
      label: col,
    }));
  }, [resolvedCity, resolvedState]);

  const handleTabChange = (tab: UserRole) => {
    setActiveTab(tab);
    setFormError('');
  };

  const handleStateChange = (newState: string) => {
    setFormError('');
    setCurrentForm((prev) => ({
      ...prev,
      state: newState,
      manualState: '',
      district: newState === OTHER_OPTION ? OTHER_OPTION : '',
      manualDistrict: '',
      city: newState === OTHER_OPTION ? OTHER_OPTION : '',
      manualCity: '',
      college: '',
      manualCollege: '',
    }));
  };

  const handleDistrictChange = (newDistrict: string) => {
    setFormError('');
    setCurrentForm((prev) => ({
      ...prev,
      district: newDistrict,
      manualDistrict: '',
      city: newDistrict === OTHER_OPTION ? OTHER_OPTION : '',
      manualCity: '',
      college: '',
      manualCollege: '',
    }));
  };

  const handleCityChange = (newCity: string) => {
    setFormError('');
    const nextColleges = getCollegesForCity(
      newCity === OTHER_OPTION ? '' : newCity,
      resolvedState
    );
    setCurrentForm((prev) => ({
      ...prev,
      city: newCity,
      manualCity: '',
      college:
        newCity.toLowerCase() === 'mathura'
          ? 'GLA University, Mathura'
          : nextColleges[0] || '',
      manualCollege: '',
    }));
  };

  const handleFieldChange = (field: keyof LoginFormState, value: string) => {
    setFormError('');
    setCurrentForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateAndSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const finalState = resolvedState;
    const finalDistrict = resolvedDistrict;
    const finalCity = resolvedCity;
    const finalCollege =
      currentForm.college === OTHER_OPTION
        ? currentForm.manualCollege.trim()
        : currentForm.college.trim();

    if (!finalState) {
      setFormError('Please select or enter your Indian State / Union Territory.');
      return;
    }
    if (!finalDistrict) {
      setFormError('Please select or enter your District.');
      return;
    }
    if (!finalCity) {
      setFormError('Please select or enter your City / Town.');
      return;
    }
    if (!finalCollege) {
      setFormError('Please select or enter your College / University.');
      return;
    }
    if (!currentForm.name.trim()) {
      setFormError(
        activeTab === 'student'
          ? 'Please enter your Student Name.'
          : 'Please enter the Staff Name.'
      );
      return;
    }
    if (!currentForm.identifier.trim()) {
      setFormError(
        activeTab === 'student'
          ? 'Please enter your University Roll Number.'
          : 'Please enter your Staff ID.'
      );
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(currentForm.email.trim())) {
      setFormError(
        activeTab === 'student'
          ? 'Please enter a valid College Email address.'
          : 'Please enter a valid Official Email address.'
      );
      return;
    }
    if (currentForm.password.trim().length < 4) {
      setFormError('Please enter a demo password with at least 4 characters.');
      return;
    }

    const cleanIdentifier = currentForm.identifier.trim();
    const user: UserAccount = {
      id: `${activeTab}_${cleanIdentifier.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      role: activeTab,
      name: currentForm.name.trim(),
      identifier: cleanIdentifier,
      email: currentForm.email.trim(),
      state: finalState,
      district: finalDistrict,
      city: finalCity,
      college: finalCollege,
      isDemo: false,
      created_at: new Date().toISOString(),
    };

    if (findBlockedRecord(user, blockedUsers)) {
      setFormError(BLOCKED_ACCOUNT_WARNING);
      return;
    }

    onLoginSuccess(user);
  };

  const handleDemoStudentLogin = () => {
    setActiveTab('student');
    setFormError('');
    setStudentForm({
      ...INITIAL_FORM,
      state: DEMO_STUDENT_PROFILE.state,
      district: DEMO_STUDENT_PROFILE.district || 'Mathura',
      city: DEMO_STUDENT_PROFILE.city,
      college: DEMO_STUDENT_PROFILE.college,
      name: DEMO_STUDENT_PROFILE.name,
      identifier: DEMO_STUDENT_PROFILE.identifier,
      email: DEMO_STUDENT_PROFILE.email,
      password: 'demo-student-pass',
    });
    if (findBlockedRecord(DEMO_STUDENT_PROFILE, blockedUsers)) {
      setFormError(BLOCKED_ACCOUNT_WARNING);
      return;
    }
    onLoginSuccess(DEMO_STUDENT_PROFILE);
  };

  const handleDemoAuthorityLogin = () => {
    setActiveTab('authority');
    setFormError('');
    setAuthorityForm({
      ...INITIAL_FORM,
      state: DEMO_AUTHORITY_PROFILE.state,
      district: DEMO_AUTHORITY_PROFILE.district || 'Mathura',
      city: DEMO_AUTHORITY_PROFILE.city,
      college: DEMO_AUTHORITY_PROFILE.college,
      name: DEMO_AUTHORITY_PROFILE.name,
      identifier: DEMO_AUTHORITY_PROFILE.identifier,
      email: DEMO_AUTHORITY_PROFILE.email,
      password: 'demo-authority-pass',
    });
    onLoginSuccess(DEMO_AUTHORITY_PROFILE);
  };

  const isAuthorityTab = activeTab === 'authority';

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FFF9EF] dark:bg-[#14121B] text-[#393444] dark:text-[#F4EFE6] flex flex-col justify-between transition-colors">
      <LoginCornerStickers />
      <main className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 lg:py-10 flex-1 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 w-full items-stretch">
          {/* Left Hero Column */}
          <section
            className={`login-fade-up lg:col-span-5 rounded-3xl p-6 sm:p-8 border pastel-soft-shadow flex flex-col justify-between transition-colors duration-200 ${
              isAuthorityTab
                ? 'authority-hero-gradient border-[#1F5E38]/15 dark:border-[#9BE3B6]/20'
                : 'pastel-hero-gradient border-[#393444]/10 dark:border-[#F4EFE6]/10'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Logo size={42} />
                  <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#393444] dark:text-[#F4EFE6]">
                    {t(language, 'appName')}
                  </h1>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleLanguage}
                    aria-label="Toggle language"
                    className="inline-flex items-center gap-1 px-2.5 h-8 rounded-xl text-xs font-semibold bg-white/80 dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 cursor-pointer"
                  >
                    <Languages className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{language === 'en' ? 'EN' : 'हिं'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label="Toggle theme"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/80 dark:bg-[#252132] border border-[#393444]/15 dark:border-[#F4EFE6]/15 cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <Sun className="w-3.5 h-3.5 text-[#F8D07A]" />
                    ) : (
                      <Moon className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {isAuthorityTab ? (
                <>
                  <p className="mt-5 font-display text-xl sm:text-2xl font-semibold text-[#174A2B] dark:text-[#A9ECC2] leading-snug">
                    Help-Desk Verification &amp; Handover Console
                  </p>
                  <p className="mt-2.5 text-sm text-[#393444]/85 dark:text-[#F4EFE6]/85 leading-relaxed">
                    Authorized campus staff manage incoming reports across all 28
                    States &amp; 8 Union Territories, verify confidential Private Proof,
                    export sanitized logs, and archive older records.
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-5 font-display text-xl sm:text-2xl font-semibold text-[#393444] dark:text-[#F4EFE6] leading-snug">
                    {t(language, 'tagline')}
                  </p>
                  <p className="mt-2.5 text-sm text-[#393444]/80 dark:text-[#F4EFE6]/80 leading-relaxed">
                    A privacy-first campus recovery portal built for Indian colleges
                    and universities. Report misplaced items, mark urgent belongings,
                    and track verified handovers through your Help-Desk.
                  </p>
                </>
              )}

              <LoginStickerBoard activeRole={activeTab} language={language} />

              <div className="mt-5 space-y-3">
                {isAuthorityTab ? (
                  <>
                    <div className="bg-white/85 dark:bg-[#1E2F26]/90 rounded-2xl p-4 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/15">
                      <div className="flex items-center gap-2 font-semibold text-sm text-[#174A2B] dark:text-[#A9ECC2]">
                        <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Inspect Confidential Proof</span>
                      </div>
                      <p className="mt-1 text-xs text-[#393444]/80 dark:text-[#F4EFE6]/80 leading-relaxed">
                        Review claimant verification notes privately in the Help-Desk
                        queue before approving handovers.
                      </p>
                    </div>
                    <div className="bg-white/85 dark:bg-[#1E2F26]/90 rounded-2xl p-4 border border-[#1F5E38]/15 dark:border-[#9BE3B6]/15">
                      <div className="flex items-center gap-2 font-semibold text-sm text-[#174A2B] dark:text-[#A9ECC2]">
                        <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Approve, Archive &amp; Export CSV</span>
                      </div>
                      <p className="mt-1 text-xs text-[#393444]/80 dark:text-[#F4EFE6]/80 leading-relaxed">
                        Items older than 30 days automatically archive; export clean
                        reports anytime without exposing sensitive fields.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white/80 dark:bg-[#242031]/90 rounded-2xl p-4 border border-[#393444]/10 dark:border-[#F4EFE6]/10">
                      <div className="flex items-center gap-2 font-semibold text-sm text-[#393444] dark:text-[#F4EFE6]">
                        <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Pan-India College Directory</span>
                      </div>
                      <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2] leading-relaxed">
                        Searchable State/UT → District → City/Town → College selection
                        with manual entry if your campus isn&apos;t listed.
                      </p>
                    </div>
                    <div className="bg-white/80 dark:bg-[#242031]/90 rounded-2xl p-4 border border-[#393444]/10 dark:border-[#F4EFE6]/10">
                      <div className="flex items-center gap-2 font-semibold text-sm text-[#393444] dark:text-[#F4EFE6]">
                        <BookMarked className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Privacy-First Campus Recovery</span>
                      </div>
                      <p className="mt-1 text-xs text-[#6E677B] dark:text-[#B6AFC2] leading-relaxed">
                        Emails, phone numbers, roll numbers, and Private Proof are
                        never shown on public item cards.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-7 pt-4 border-t border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs text-[#6E677B] dark:text-[#B6AFC2]">
                100% browser localStorage · No backend required
              </span>
              <button
                type="button"
                onClick={onResetDemoData}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#393444] dark:text-[#E9DDFB] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(language, 'resetDemoData')}</span>
              </button>
            </div>
          </section>

          {/* Right Dual-Tab Login Card */}
          <section
            className={`login-fade-up-delay lg:col-span-7 rounded-3xl p-6 sm:p-8 border pastel-soft-shadow flex flex-col justify-between transition-colors duration-200 ${
              isAuthorityTab
                ? 'bg-[#F8FCF9] dark:bg-[#19241E] border-[#1F5E38]/20 dark:border-[#9BE3B6]/20'
                : 'bg-white/95 dark:bg-[#1E1B28] border-[#393444]/10 dark:border-[#F4EFE6]/10'
            }`}
          >
            <div>
              {/* Dual Tabs */}
              <div
                role="tablist"
                aria-label="Login Role Tabs"
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 bg-[#FFF9EF] dark:bg-[#14121B] rounded-2xl border border-[#393444]/10 dark:border-[#F4EFE6]/10"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'student'}
                  onClick={() => handleTabChange('student')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'student'
                      ? 'bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] shadow-xs'
                      : 'text-[#6E677B] dark:text-[#B6AFC2] hover:text-[#393444] dark:hover:text-[#F4EFE6]'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Student Login</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'authority'}
                  onClick={() => handleTabChange('authority')}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'authority'
                      ? 'bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#E7F9EE] shadow-xs'
                      : 'text-[#6E677B] dark:text-[#B6AFC2] hover:text-[#393444] dark:hover:text-[#F4EFE6]'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Authority Login (Help-Desk)</span>
                </button>
              </div>

              {/* Quick Demo Login */}
              <div className="mt-5 p-4 rounded-2xl bg-[#FFF9EF] dark:bg-[#15131D] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#393444] dark:text-[#F4EFE6]">
                    Quick Academic Demo Access
                  </p>
                  <p className="text-xs text-[#6E677B] dark:text-[#B6AFC2] mt-0.5">
                    {activeTab === 'student'
                      ? 'Auto-fill a GLA University student profile and open Student Home.'
                      : 'Auto-fill a Help-Desk officer profile and open Authority Dashboard.'}
                  </p>
                </div>

                {activeTab === 'student' ? (
                  <button
                    type="button"
                    onClick={handleDemoStudentLogin}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#E9DDFB] dark:bg-[#352C50] text-[#393444] dark:text-[#F4EFE6] hover:bg-[#dccbfa] dark:hover:bg-[#433763] hover:-translate-y-0.5 active:translate-y-0 border border-[#393444]/15 dark:border-[#F4EFE6]/15 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Login as Demo Student</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDemoAuthorityLogin}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#DDF3E4] dark:bg-[#224132] text-[#174A2B] dark:text-[#E7F9EE] hover:bg-[#c7ebd3] dark:hover:bg-[#2A513E] hover:-translate-y-0.5 active:translate-y-0 border border-[#1F5E38]/20 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Login as Demo Authority</span>
                  </button>
                )}
              </div>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 p-3.5 rounded-2xl bg-[#F9E1EB] dark:bg-[#442331] border border-[#8A2346]/20 text-sm text-[#7D1E3F] dark:text-[#F8B6CB] flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={validateAndSubmit} className="mt-5 space-y-4" noValidate>
                {/* 4-Level Searchable Cascading Location: State/UT -> District -> City/Town -> College */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <SearchableSelect
                    id={`${activeTab}-state`}
                    label="Indian State / Union Territory"
                    value={currentForm.state}
                    options={stateOptions}
                    placeholder="Select State or UT"
                    manualValue={currentForm.manualState}
                    onManualValueChange={(val) =>
                      handleFieldChange('manualState', val)
                    }
                    manualPlaceholder="Enter State / UT name"
                    onChange={handleStateChange}
                  />

                  <SearchableSelect
                    id={`${activeTab}-district`}
                    label="District"
                    value={currentForm.district}
                    options={districtOptions}
                    disabled={!currentForm.state}
                    loading={isLoadingDistricts}
                    placeholder={
                      currentForm.state
                        ? 'Select District'
                        : 'Select State/UT first'
                    }
                    manualValue={currentForm.manualDistrict}
                    onManualValueChange={(val) =>
                      handleFieldChange('manualDistrict', val)
                    }
                    manualPlaceholder="Enter District name"
                    onChange={handleDistrictChange}
                  />

                  <SearchableSelect
                    id={`${activeTab}-city`}
                    label="City / Town"
                    value={currentForm.city}
                    options={cityOptions}
                    disabled={!currentForm.district}
                    placeholder={
                      currentForm.district
                        ? 'Select City / Town'
                        : 'Select District first'
                    }
                    manualValue={currentForm.manualCity}
                    onManualValueChange={(val) =>
                      handleFieldChange('manualCity', val)
                    }
                    manualPlaceholder="Enter City or Town name"
                    onChange={handleCityChange}
                  />

                  <SearchableSelect
                    id={`${activeTab}-college`}
                    label={
                      activeTab === 'student'
                        ? 'College / University'
                        : 'College / Help-Desk Campus'
                    }
                    value={currentForm.college}
                    options={collegeOptions}
                    disabled={!resolvedCity && currentForm.city !== OTHER_OPTION}
                    placeholder={
                      resolvedCity
                        ? 'Select College / University'
                        : 'Select City/Town first'
                    }
                    manualValue={currentForm.manualCollege}
                    onManualValueChange={(val) =>
                      handleFieldChange('manualCollege', val)
                    }
                    manualPlaceholder="Enter College or University name"
                    onChange={(val) => handleFieldChange('college', val)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor={`${activeTab}-name`}
                      className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                    >
                      {activeTab === 'student' ? 'Student Name' : 'Staff Name'}
                    </label>
                    <input
                      id={`${activeTab}-name`}
                      type="text"
                      value={currentForm.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder={
                        activeTab === 'student'
                          ? 'e.g., Priyanshi Dixit'
                          : 'e.g., Dr. R.K. Sharma'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/60 dark:placeholder:text-[#B6AFC2]/60 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${activeTab}-identifier`}
                      className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                    >
                      {activeTab === 'student'
                        ? 'University Roll Number'
                        : 'Staff ID'}
                    </label>
                    <input
                      id={`${activeTab}-identifier`}
                      type="text"
                      value={currentForm.identifier}
                      onChange={(e) =>
                        handleFieldChange('identifier', e.target.value)
                      }
                      placeholder={
                        activeTab === 'student'
                          ? 'e.g., 2615000142'
                          : 'e.g., GLA-HD-104'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/60 dark:placeholder:text-[#B6AFC2]/60 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor={`${activeTab}-email`}
                      className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                    >
                      {activeTab === 'student'
                        ? 'College Email'
                        : 'Official Email'}
                    </label>
                    <input
                      id={`${activeTab}-email`}
                      type="email"
                      value={currentForm.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder={
                        activeTab === 'student'
                          ? 'name@gla.ac.in'
                          : 'helpdesk@gla.ac.in'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/60 dark:placeholder:text-[#B6AFC2]/60 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${activeTab}-password`}
                      className="block text-xs font-semibold text-[#393444] dark:text-[#F4EFE6] mb-1.5"
                    >
                      Password
                    </label>
                    <input
                      id={`${activeTab}-password`}
                      type="password"
                      value={currentForm.password}
                      onChange={(e) =>
                        handleFieldChange('password', e.target.value)
                      }
                      placeholder="Enter demo password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF9EF] dark:bg-[#1E1B28] border border-[#393444]/15 dark:border-[#F4EFE6]/15 text-sm text-[#393444] dark:text-[#F4EFE6] placeholder:text-[#6E677B]/60 dark:placeholder:text-[#B6AFC2]/60 focus:outline-none focus:ring-2 focus:ring-[#393444]/30"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className={`w-full py-3 px-5 rounded-2xl text-sm font-semibold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ${
                      isAuthorityTab
                        ? 'bg-[#1F5E38] text-white hover:bg-[#174A2B]'
                        : 'bg-[#393444] dark:bg-[#E9DDFB] text-[#FFF9EF] dark:text-[#1E1B28] hover:bg-[#4d465b] dark:hover:bg-[#dccbfa]'
                    }`}
                  >
                    {activeTab === 'student'
                      ? 'Sign In as Student'
                      : 'Sign In to Help-Desk'}
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-6 p-3.5 rounded-2xl bg-[#FFE3D5]/55 dark:bg-[#32221E] border border-[#393444]/10 dark:border-[#F4EFE6]/10 flex items-start gap-2.5">
              <Info
                className="w-4 h-4 text-[#393444] dark:text-[#FFD6C2] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-xs text-[#393444]/85 dark:text-[#F4EFE6]/85 leading-relaxed">
                <strong>Academic Prototype Notice:</strong> Login credentials in
                this frontend-only B.Tech project are demo-level only and stored in
                your browser&apos;s localStorage. They do not provide production
                authentication or server-side security.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
