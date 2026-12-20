"use client"

import React, { useState, useEffect, useRef, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { Check, CheckCircle2, ArrowRight, Headphones, Lock, UserPlus, LogIn } from "lucide-react"
import { toPersianDigits } from "@/lib/utils"

function LoginFlowContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectUrl = searchParams.get("redirect") || "/"

  const { loginWithPhone, verifyOtp, loginWithPassword, registerWithPhone, completeProfile, user, mockOtpHint } =
    useAuth()
  const { smsAuthEnabled, store } = useStoreSettings()

  // Mode when SMS OTP is not active yet: "register" | "login"
  const [authTab, setAuthTab] = useState<"register" | "login">("register")
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [regPhone, setRegPhone] = useState("")
  const [regFirstName, setRegFirstName] = useState("")
  const [regLastName, setRegLastName] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [authError, setAuthError] = useState("")
  const [loading, setLoading] = useState(false)

  // OTP Steps (when smsAuthEnabled === true): 1: Phone, 2: OTP, 3: Profile, 4: Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [phone, setPhone] = useState("")
  const [phoneError, setPhoneError] = useState("")
  const [otp, setOtp] = useState(["", "", "", "", ""])
  const [otpError, setOtpError] = useState("")
  const [showToast, setShowToast] = useState(false)
  const [countdown, setCountdown] = useState(59)
  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([])

  // Step 3: Profile
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [workshopName, setWorkshopName] = useState("")
  const [birthYear, setBirthYear] = useState("")
  const [birthMonth, setBirthMonth] = useState("")
  const [birthDay, setBirthDay] = useState("")
  const [nationalId, setNationalId] = useState("")

  const PERSIAN_MONTHS = [
    { value: "01", label: "فروردین" },
    { value: "02", label: "اردیبهشت" },
    { value: "03", label: "خرداد" },
    { value: "04", label: "تیر" },
    { value: "05", label: "مرداد" },
    { value: "06", label: "شهریور" },
    { value: "07", label: "مهر" },
    { value: "08", label: "آبان" },
    { value: "09", label: "آذر" },
    { value: "10", label: "دی" },
    { value: "11", label: "بهمن" },
    { value: "12", label: "اسفند" },
  ]
  const PERSIAN_YEARS = Array.from({ length: 70 }, (_, i) => 1402 - i)
  const PERSIAN_DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"))

  useEffect(() => {
    if (step === 2 && countdown > 0) {
      const timer = setInterval(() => setCountdown((c) => c - 1), 1000)
      return () => clearInterval(timer)
    }
  }, [step, countdown])

  // Real Password Login / Register (when SMS panel is not yet configured)
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError("")
    setLoading(true)
    const res = await loginWithPassword(identifier, password)
    setLoading(false)
    if (res.ok) {
      router.push(redirectUrl)
    } else {
      setAuthError(res.error || "ورود ناموفق بود.")
    }
  }

  const handlePhoneRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError("")
    const fn = regFirstName.trim()
    const ln = regLastName.trim()
    if (!fn || !ln || fn.toLowerCase() === "customer" || ln.toLowerCase() === "customer") {
      setAuthError("لطفاً نام و نام خانوادگی معتبر وارد نمایید.")
      return
    }
    setLoading(true)
    const res = await registerWithPhone({
      phone: regPhone,
      firstName: fn,
      lastName: ln,
      password: regPassword,
    })
    setLoading(false)
    if (res.ok) {
      router.push(redirectUrl)
    } else {
      setAuthError(res.error || "ثبت‌نام ناموفق بود.")
    }
  }

  // Real OTP Flow (when smsAuthEnabled === true)
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone || phone.length < 10) {
      setPhoneError("لطفاً شماره موبایل معتبر ۱۱ رقمی وارد نمایید.")
      return
    }
    setPhoneError("")
    setLoading(true)
    const res = await loginWithPhone(phone)
    setLoading(false)
    if (!res.ok) {
      setPhoneError(res.error || "خطا در ارسال کد پیامکی.")
      return
    }
    setStep(2)
    setShowToast(true)
    setCountdown(59)
    setTimeout(() => setShowToast(false), 3500)
    setTimeout(() => otpInputsRef.current[0]?.focus(), 100)
  }

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) {
      const digits = val.slice(0, 5).split("")
      const newOtp = [...otp]
      digits.forEach((d, i) => {
        newOtp[i] = d
      })
      setOtp(newOtp)
      if (digits.length === 5) otpInputsRef.current[4]?.focus()
      return
    }
    const newOtp = [...otp]
    newOtp[index] = val
    setOtp(newOtp)
    if (val && index < 4) otpInputsRef.current[index + 1]?.focus()
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus()
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setOtpError("")
    const fullCode = otp.join("")
    if (fullCode.length < 4) return

    setLoading(true)
    const res = await verifyOtp(fullCode)
    setLoading(false)
    if (res.ok) {
      setStep(3)
    } else {
      setOtpError(res.error || "کد تأیید نامعتبر است.")
    }
  }

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const fn = firstName.trim()
    const ln = lastName.trim()
    if (!fn || !ln || fn.toLowerCase() === "customer" || ln.toLowerCase() === "customer") {
      setOtpError("لطفاً نام و نام خانوادگی معتبر خود را وارد کنید.")
      return
    }
    setOtpError("")
    const birthDate =
      birthYear && birthMonth && birthDay ? `${birthYear}/${birthMonth}/${birthDay}` : undefined
    completeProfile({
      firstName: fn,
      lastName: ln,
      workshopName: workshopName.trim() || undefined,
      birthDate,
      nationalId: nationalId.trim() || undefined,
    })
    setStep(4)
  }

  const handleFinish = () => {
    router.push(redirectUrl)
  }

  const cleanSupportPhone = store.phone.replace(/\s+/g, "")
  const waNumber = cleanSupportPhone.startsWith("0")
    ? `98${cleanSupportPhone.slice(1)}`
    : cleanSupportPhone

  return (
    <div className="min-h-[85vh] flex flex-col justify-between py-3 relative">
      {showToast && (
        <div className="fixed top-12 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="bg-slate-900 text-white rounded-2xl px-4 py-2.5 flex items-center gap-2.5 shadow-xl text-xs font-bold border border-slate-700 pointer-events-auto">
            <CheckCircle2 className="w-4 h-4 text-red-600 shrink-0" />
            <span>کد تأیید به شماره شما ارسال شد.</span>
          </div>
        </div>
      )}

      {!smsAuthEnabled ? (
        /* ================= REAL PHONE+PASSWORD AUTH (WHEN SMS PANEL IS NOT YET ACTIVE) ================= */
        <div className="my-auto py-4 space-y-5">
          <div className="space-y-1.5">
            <span className="text-[11.5px] font-bold text-red-600 dark:text-red-400">
              به {store.name} خوش آمدید
            </span>
            <h1 className="text-[17px] font-black text-slate-900 dark:text-zinc-100 leading-snug">
              ورود یا ساخت حساب کاربری واقعی در {store.name}
            </h1>
            <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 leading-relaxed">
              حساب شما مستقیماً در سامانه ثبت شده و سفارش‌ها با شماره تماس شما ذخیره می‌شوند.
            </p>
          </div>

          {/* Tabs: ثبت‌نام | ورود */}
          <div className="grid grid-cols-2 gap-1 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setAuthTab("register")
                setAuthError("")
              }}
              className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                authTab === "register"
                  ? "bg-red-600 text-white shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>ثبت‌نام با موبایل</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab("login")
                setAuthError("")
              }}
              className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                authTab === "login"
                  ? "bg-red-600 text-white shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>ورود به حساب</span>
            </button>
          </div>

          {authError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-400 font-medium">
              {authError}
            </div>
          )}

          {authTab === "register" ? (
            <form onSubmit={handlePhoneRegister} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                  شماره موبایل *
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="09121234567"
                  className="w-full h-12 px-4 text-left font-num text-sm tracking-wider rounded-2xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 placeholder:text-zinc-600 focus:border-red-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">نام *</label>
                  <input
                    type="text"
                    required
                    value={regFirstName}
                    onChange={(e) => setRegFirstName(e.target.value)}
                    placeholder="نام"
                    className="w-full h-11 px-3 text-xs rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 focus:border-red-600 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                    نام خانوادگی *
                  </label>
                  <input
                    type="text"
                    required
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    placeholder="نام خانوادگی"
                    className="w-full h-11 px-3 text-xs rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 focus:border-red-600 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                  رمز عبور (حداقل ۶ کاراکتر) *
                </label>
                <div className="relative">
                  <input
                    type="password"
                    dir="ltr"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full h-12 px-4 text-left text-sm rounded-2xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 focus:border-red-600 outline-none"
                  />
                  <Lock className="w-4 h-4 text-zinc-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-[13px] font-bold shadow-xs active:scale-[0.98] transition-all flex items-center justify-center"
              >
                {loading ? "در حال ثبت‌نام..." : "ساخت حساب کاربری و ورود"}
              </button>
            </form>
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                  شماره موبایل یا ایمیل *
                </label>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="09121234567"
                  className="w-full h-12 px-4 text-left font-num text-sm tracking-wider rounded-2xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 placeholder:text-zinc-600 focus:border-red-600 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">رمز عبور *</label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full h-12 px-4 text-left text-sm rounded-2xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 focus:border-red-600 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-[13px] font-bold shadow-xs active:scale-[0.98] transition-all flex items-center justify-center"
              >
                {loading ? "در حال ورود..." : "ورود به حساب کاربری"}
              </button>
            </form>
          )}
        </div>
      ) : (
        /* ================= REAL SMS OTP FLOW (WHEN MANOOCH SMS IS ENABLED) ================= */
        <>
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-1.5 px-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i <= step ? "bg-red-600" : "bg-slate-200 dark:bg-zinc-800"
                  }`}
                />
              ))}
            </div>

            {step > 1 && step < 4 && (
              <button
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                className="flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200 transition-colors pt-1"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>بازگشت به مرحله قبل</span>
              </button>
            )}
          </div>

          <div className="my-auto py-6">
            {step === 1 && (
              <form onSubmit={handlePhoneSubmit} className="space-y-6">
                <div className="space-y-1.5">
                  <span className="text-[11.5px] font-bold text-red-600 dark:text-red-400">
                    به {store.name} خوش آمدید
                  </span>
                  <h1 className="text-[17px] font-black text-slate-900 dark:text-zinc-100 leading-snug">
                    {store.name}؛ تامین تخصصی تجهیزات کمپینگ، کوه‌نوردی و خودروهای دودیفرانسیل
                  </h1>
                  <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    برای ورود یا ساخت حساب، شماره موبایل‌تان را وارد کنید.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">شماره موبایل</label>
                  <div className="relative flex items-center h-12 rounded-2xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] overflow-hidden focus-within:border-red-600 dark:focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-600/20 transition-all">
                    <input
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="۰۹۱۲ ۱۲۳ ۴۵۶۷"
                      className="w-full h-full px-4 text-left font-num text-sm tracking-wider text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 outline-none bg-transparent"
                      autoFocus
                    />
                  </div>
                  {phoneError ? (
                    <p className="text-[10.5px] text-red-500">{phoneError}</p>
                  ) : (
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500">
                      شماره‌ای که به نام خودتان است را وارد کنید.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={phone.length < 10 || loading}
                  className={`w-full h-12 rounded-2xl text-[13px] font-bold shadow-xs active:scale-[0.98] transition-all flex items-center justify-center ${
                    phone.length >= 10 && !loading
                      ? "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20"
                      : "bg-slate-200 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 cursor-not-allowed"
                  }`}
                >
                  {loading ? "در حال ارسال..." : "دریافت کد تأیید"}
                </button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div className="space-y-1.5 text-center">
                  <span className="text-[11.5px] font-bold text-red-600 dark:text-red-400">تأیید شماره موبایل</span>
                  <h2 className="text-[17px] font-black text-slate-900 dark:text-zinc-100">کد تأیید را وارد کنید</h2>
                  <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
                    کد ۵ رقمی به شماره{" "}
                    <span dir="ltr" className="font-num font-bold text-slate-800 dark:text-zinc-200 inline-block">
                      {toPersianDigits(phone)}
                    </span>{" "}
                    ارسال شد.
                    {mockOtpHint && (
                      <span className="block mt-1 text-emerald-500 font-num font-bold">
                        کد آزمایشی: {toPersianDigits(mockOtpHint)}
                      </span>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline"
                  >
                    ویرایش شماره
                  </button>
                </div>

                <div className="flex justify-center gap-2.5" dir="ltr">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputsRef.current[idx] = el
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`w-12 h-14 text-center font-num text-xl font-bold rounded-2xl border transition-all outline-none ${
                        digit
                          ? "border-red-600 bg-red-50 dark:bg-red-950/30 text-slate-900 dark:text-zinc-100"
                          : "border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20"
                      }`}
                    />
                  ))}
                </div>

                {otpError && <p className="text-center text-xs text-red-500 font-medium">{otpError}</p>}

                <button
                  type="submit"
                  disabled={otp.join("").length < 4 || loading}
                  className={`w-full h-12 rounded-2xl text-[13px] font-bold shadow-xs active:scale-[0.98] transition-all flex items-center justify-center ${
                    otp.join("").length >= 4 && !loading
                      ? "bg-red-600 hover:bg-red-700 text-white shadow-red-600/20"
                      : "bg-slate-200 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 cursor-not-allowed"
                  }`}
                >
                  {loading ? "در حال بررسی..." : "تأیید و ادامه"}
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                      ارسال مجدد کد تا{" "}
                      <span className="font-num font-bold text-slate-700 dark:text-zinc-300">
                        ۰:{toPersianDigits(countdown.toString().padStart(2, "0"))}
                      </span>{" "}
                      دیگر
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCountdown(59)
                        void loginWithPhone(phone)
                      }}
                      className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline"
                    >
                      ارسال مجدد کد تأیید
                    </button>
                  )}
                </div>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[11.5px] font-bold text-red-600 dark:text-red-400">تکمیل حساب کاربری</span>
                  <h2 className="text-[17px] font-black text-slate-900 dark:text-zinc-100">خوشحالیم که اینجایید</h2>
                </div>

                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300">نام *</label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full h-10 text-xs px-3 rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 outline-none"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300">نام خانوادگی *</label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full h-10 text-xs px-3 rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300">تاریخ تولد (اختیاری)</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      <select
                        value={birthDay}
                        onChange={(e) => setBirthDay(e.target.value)}
                        className="h-10 text-xs px-2 rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-800 dark:text-zinc-100 font-num"
                      >
                        <option value="">روز</option>
                        {PERSIAN_DAYS.map((d) => (
                          <option key={d} value={d}>{toPersianDigits(d)}</option>
                        ))}
                      </select>
                      <select
                        value={birthMonth}
                        onChange={(e) => setBirthMonth(e.target.value)}
                        className="h-10 text-xs px-2 rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-800 dark:text-zinc-100"
                      >
                        <option value="">ماه</option>
                        {PERSIAN_MONTHS.map((m) => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                      <select
                        value={birthYear}
                        onChange={(e) => setBirthYear(e.target.value)}
                        className="h-10 text-xs px-2 rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-800 dark:text-zinc-100 font-num"
                      >
                        <option value="">سال</option>
                        {PERSIAN_YEARS.map((y) => (
                          <option key={y} value={String(y)}>{toPersianDigits(y)}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10.5px] font-bold text-slate-700 dark:text-zinc-300">کد ملی (اختیاری)</label>
                    <input
                      type="text"
                      dir="ltr"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      className="w-full h-10 text-xs px-3 rounded-xl border border-slate-300 dark:border-zinc-800 bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 font-num text-left"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-[13px] font-bold"
                >
                  تکمیل و ورود به حساب
                </button>
              </form>
            )}

            {step === 4 && (
              <div className="space-y-5 text-center">
                <div className="w-16 h-16 rounded-full bg-zinc-900 text-white flex items-center justify-center mx-auto border-2 border-red-600">
                  <Check className="w-8 h-8 stroke-[2.5] text-red-500" />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-red-600 dark:text-red-400">حساب شما آماده است</span>
                  <h2 className="text-[19px] font-black text-slate-900 dark:text-zinc-100">
                    {firstName || user?.firstName || "همراه عزیز"}، خوش آمدی!
                  </h2>
                </div>
                <button
                  onClick={handleFinish}
                  className="w-full h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-[13px] font-bold"
                >
                  پایان و ورود به فروشگاه
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Footer Support Link */}
      <div className="text-center pt-4 border-t border-slate-200 dark:border-zinc-800/80">
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <Headphones className="w-3.5 h-3.5 text-red-600 dark:text-red-500" />
          <span>مشکلی دارید؟ ارتباط با پشتیبانی</span>
        </a>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-zinc-500">در حال بارگذاری...</div>}>
      <LoginFlowContent />
    </Suspense>
  )
}
