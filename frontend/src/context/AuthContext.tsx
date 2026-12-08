"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { pccRequest, latinDigits, jalaliToISODate } from "@/lib/pcc"

export interface UserAddress {
  id: string
  title: string
  address: string
  isDefault: boolean
  recipientName?: string
  recipientPhone?: string
  postalCode?: string
}

export interface UserProfile {
  phone: string
  email?: string
  role?: string
  firstName: string
  lastName: string
  workshopName?: string
  birthDate?: string
  nationalId?: string
}

interface PccAddressRaw {
  id: string
  title?: string | null
  street: string
  city?: string | null
  province?: string | null
  postalCode?: string | null
  recipientName?: string | null
  phone?: string | null
  isDefault?: boolean
}

interface PccUserRaw {
  id: string
  email?: string | null
  role?: string | null
  phone?: string | null
  firstName?: string | null
  lastName?: string | null
  nationalId?: string | null
  birthDate?: string | null
  addresses?: PccAddressRaw[]
}

interface AuthResult {
  ok: boolean
  error?: string
}

interface AuthContextType {
  isLoggedIn: boolean
  user: UserProfile | null
  pccToken: string | null
  mockOtpHint: string | null
  addresses: UserAddress[]
  selectedAddress: UserAddress | null
  loginWithPhone: (phone: string) => Promise<AuthResult>
  verifyOtp: (code: string) => Promise<AuthResult>
  loginWithPassword: (identifier: string, password: string) => Promise<AuthResult>
  registerWithPhone: (data: {
    phone: string
    firstName: string
    lastName: string
    password: string
  }) => Promise<AuthResult>
  completeProfile: (profile: Partial<UserProfile>) => void
  logout: () => void
  addAddress: (address: Omit<UserAddress, "id">) => void
  selectAddress: (id: string) => void
  deleteAddress: (id: string) => void
}

function mapPccAddress(raw: PccAddressRaw): UserAddress {
  const fullAddress = [raw.province, raw.city, raw.street].filter(Boolean).join("، ")
  return {
    id: raw.id,
    title: raw.title || "نشانی منتخب",
    address: fullAddress || raw.street,
    isDefault: Boolean(raw.isDefault),
    recipientName: raw.recipientName || undefined,
    recipientPhone: raw.phone || undefined,
    postalCode: raw.postalCode || undefined,
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [pccToken, setPccToken] = useState<string | null>(null)
  const [mockOtpHint, setMockOtpHint] = useState<string | null>(null)
  const [addresses, setAddresses] = useState<UserAddress[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)

  useEffect(() => {
    setIsClient(true)
    const storedAuth = localStorage.getItem("r1offroad_auth")
    if (storedAuth) {
      try {
        const parsed = JSON.parse(storedAuth)
        setIsLoggedIn(parsed.isLoggedIn || false)
        setUser(parsed.user || null)
        setPccToken(parsed.pccToken || null)
        setAddresses(parsed.addresses || [])
        setSelectedAddressId(parsed.selectedAddressId || null)

        if (parsed.pccToken) {
          Promise.all([
            pccRequest<PccUserRaw>("/auth/me", {}, parsed.pccToken).catch(() => null),
            pccRequest<PccAddressRaw[]>("/users/addresses", {}, parsed.pccToken).catch(() => null),
          ]).then(([me, pccAddrs]) => {
            if (me) {
              setUser((prev) => ({
                phone: me.phone || prev?.phone || "",
                email: me.email || prev?.email,
                role: me.role || prev?.role,
                firstName: me.firstName || prev?.firstName || "",
                lastName: me.lastName || prev?.lastName || "",
                nationalId: me.nationalId || prev?.nationalId,
                workshopName: prev?.workshopName,
                birthDate: me.birthDate || prev?.birthDate,
              }))
            }
            if (Array.isArray(pccAddrs)) {
              const mapped = pccAddrs.map(mapPccAddress)
              setAddresses(mapped)
              const def = mapped.find((a) => a.isDefault) || mapped[0]
              if (def) setSelectedAddressId(def.id)
            }
          })
        }
      } catch (e) {
        console.error("Error reading auth storage", e)
      }
    }
  }, [])

  useEffect(() => {
    if (!isClient) return
    localStorage.setItem(
      "r1offroad_auth",
      JSON.stringify({
        isLoggedIn,
        user,
        pccToken,
        addresses,
        selectedAddressId,
      })
    )
  }, [isLoggedIn, user, pccToken, addresses, selectedAddressId, isClient])

  const applyPccSession = async (res: { accessToken?: string; token?: string; user?: PccUserRaw }, fallbackPhone = "") => {
    const token = res?.accessToken || res?.token || null
    if (!token || !res?.user) {
      throw new Error("پاسخ احراز هویت معتبر نیست.")
    }
    setPccToken(token)
    setUser((prev) => ({
      phone: res.user?.phone || prev?.phone || fallbackPhone,
      email: res.user?.email || prev?.email,
      role: res.user?.role || "CUSTOMER",
      firstName: res.user?.firstName || prev?.firstName || "",
      lastName: res.user?.lastName || prev?.lastName || "",
      nationalId: res.user?.nationalId || prev?.nationalId,
      workshopName: prev?.workshopName,
      birthDate: res.user?.birthDate || prev?.birthDate,
    }))
    if (Array.isArray(res.user.addresses) && res.user.addresses.length > 0) {
      const mapped = res.user.addresses.map(mapPccAddress)
      setAddresses(mapped)
      setSelectedAddressId((mapped.find((a) => a.isDefault) || mapped[0]).id)
    } else {
      const pccAddrs = await pccRequest<PccAddressRaw[]>("/users/addresses", {}, token).catch(() => [])
      if (pccAddrs.length > 0) {
        const mapped = pccAddrs.map(mapPccAddress)
        setAddresses(mapped)
        setSelectedAddressId((mapped.find((a) => a.isDefault) || mapped[0]).id)
      }
    }
    setIsLoggedIn(true)
  }

  const loginWithPhone = async (phone: string): Promise<AuthResult> => {
    setMockOtpHint(null)
    setUser((prev) => (prev ? { ...prev, phone } : { phone, firstName: "", lastName: "" }))

    const normalized = latinDigits(phone).replace(/\s+/g, "")
    try {
      const res = await pccRequest<{ code?: string; mockCode?: string }>("/auth/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone: normalized }),
      })
      const hint = res?.code || res?.mockCode
      if (hint) setMockOtpHint(String(hint))
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "ارسال کد تأیید پیامکی انجام نشد.",
      }
    }
  }

  const verifyOtp = async (code: string): Promise<AuthResult> => {
    const cleanCode = latinDigits(code).trim()
    const cleanPhone = latinDigits(user?.phone || "").replace(/\s+/g, "")

    if (cleanCode.length < 4) {
      return { ok: false, error: "کد تأیید کامل نیست." }
    }

    try {
      const res = await pccRequest<{ accessToken?: string; token?: string; user?: PccUserRaw }>(
        "/auth/otp/verify",
        {
          method: "POST",
          body: JSON.stringify({ phone: cleanPhone, code: cleanCode }),
        }
      )
      await applyPccSession(res, cleanPhone)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "کد تأیید نادرست یا منقضی شده است.",
      }
    }
  }

  const loginWithPassword = async (identifier: string, password: string): Promise<AuthResult> => {
    const cleanId = latinDigits(identifier).trim()
    if (!cleanId || !password) {
      return { ok: false, error: "شماره تماس / ایمیل و رمز عبور را وارد کنید." }
    }
    try {
      const res = await pccRequest<{ accessToken?: string; token?: string; user?: PccUserRaw }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: cleanId, password }),
        }
      )
      await applyPccSession(res, cleanId.includes("@") ? "" : cleanId)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "شماره موبایل یا رمز عبور اشتباه است.",
      }
    }
  }

  const registerWithPhone = async (data: {
    phone: string
    firstName: string
    lastName: string
    password: string
  }): Promise<AuthResult> => {
    const cleanPhone = latinDigits(data.phone).replace(/\s+/g, "")
    if (cleanPhone.length < 10) {
      return { ok: false, error: "شماره موبایل معتبر ۱۱ رقمی وارد کنید." }
    }
    if (data.password.length < 6) {
      return { ok: false, error: "رمز عبور باید حداقل ۶ کاراکتر باشد." }
    }
    try {
      const res = await pccRequest<{ accessToken?: string; token?: string; user?: PccUserRaw }>(
        "/auth/register",
        {
          method: "POST",
          body: JSON.stringify({
            phone: cleanPhone,
            email: `${cleanPhone}@customer.r1offroad.ir`,
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            password: data.password,
          }),
        }
      )
      await applyPccSession(res, cleanPhone)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "خطا در ثبت‌نام. ممکن است این شماره قبلاً ثبت شده باشد.",
      }
    }
  }

  const completeProfile = (profile: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) {
        return {
          phone: "",
          firstName: profile.firstName || "کاربر",
          lastName: profile.lastName || "آروان آفرود",
          ...profile,
        }
      }
      return { ...prev, ...profile }
    })

    if (pccToken) {
      let isoBirthDate: string | undefined
      if (profile.birthDate) {
        try {
          isoBirthDate = jalaliToISODate(profile.birthDate)
        } catch {
          isoBirthDate = undefined
        }
      }
      pccRequest(
        "/auth/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            ...(profile.firstName ? { firstName: profile.firstName } : {}),
            ...(profile.lastName ? { lastName: profile.lastName } : {}),
            ...(profile.nationalId ? { nationalId: latinDigits(profile.nationalId) } : {}),
            ...(isoBirthDate ? { birthDate: isoBirthDate } : {}),
          }),
        },
        pccToken
      ).catch(() => {})
    }
  }

  const logout = () => {
    setIsLoggedIn(false)
    setUser(null)
    setPccToken(null)
    setMockOtpHint(null)
    setAddresses([])
    setSelectedAddressId(null)
    localStorage.removeItem("r1offroad_auth")
  }

  const addAddress = (addrData: Omit<UserAddress, "id">) => {
    const tempId = "addr-" + Date.now()
    const newAddr: UserAddress = { ...addrData, id: tempId }

    setAddresses((prev) => {
      if (newAddr.isDefault) {
        return [...prev.map((a) => ({ ...a, isDefault: false })), newAddr]
      }
      return [...prev, newAddr]
    })
    setSelectedAddressId(tempId)

    if (pccToken) {
      pccRequest<PccAddressRaw>(
        "/users/addresses",
        {
          method: "POST",
          body: JSON.stringify({
            title: addrData.title || "نشانی",
            recipientName: addrData.recipientName || `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "مشتری",
            phone: latinDigits(addrData.recipientPhone || user?.phone || "09121234567"),
            street: addrData.address,
            city: "تهران",
            province: "تهران",
            postalCode: addrData.postalCode ? latinDigits(addrData.postalCode) : undefined,
            isDefault: addrData.isDefault,
          }),
        },
        pccToken
      )
        .then((created) => {
          if (created?.id) {
            setAddresses((prev) =>
              prev.map((a) => (a.id === tempId ? { ...a, id: created.id } : a))
            )
            setSelectedAddressId(created.id)
          }
        })
        .catch(() => {})
    }
  }

  const selectAddress = (id: string) => {
    setSelectedAddressId(id)
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })))

    if (pccToken && !id.startsWith("addr-")) {
      pccRequest(
        `/users/addresses/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isDefault: true }),
        },
        pccToken
      ).catch(() => {})
    }
  }

  const deleteAddress = (id: string) => {
    const remaining = addresses.filter((a) => a.id !== id)
    setAddresses(remaining)
    if (selectedAddressId === id) {
      setSelectedAddressId(remaining.length > 0 ? remaining[0].id : null)
    }

    if (pccToken && !id.startsWith("addr-")) {
      pccRequest(`/users/addresses/${id}`, { method: "DELETE" }, pccToken).catch(() => {})
    }
  }

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) ||
    addresses.find((a) => a.isDefault) ||
    addresses[0] ||
    null

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        user,
        pccToken,
        mockOtpHint,
        addresses,
        selectedAddress,
        loginWithPhone,
        verifyOtp,
        loginWithPassword,
        registerWithPhone,
        completeProfile,
        logout,
        addAddress,
        selectAddress,
        deleteAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
