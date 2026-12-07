"use client"

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { pccRequest } from "@/lib/pcc"
import {
  ChevronRight,
  Plus,
  Send,
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  Compass,
  ArrowLeft,
  X,
} from "lucide-react"

interface Message {
  id: string
  sender: "user" | "support"
  text: string
  time: string
}

interface TicketItem {
  id: string
  title: string
  department: string
  status: "open" | "answered" | "closed"
  date: string
  messages: Message[]
}

const INITIAL_TICKETS: TicketItem[] = [
  {
    id: "TK-8491",
    title: "استعلام گارانتی و اتصالات نصب چادر سقفی هاردشل R1 Pro",
    department: "پشتیبانی فنی و نصب",
    status: "answered",
    date: "امروز ساعت ۱۸:۲۰",
    messages: [
      {
        id: "m1",
        sender: "user",
        text: "سلام وقت بخیر، چادر سقفی رو تحویل گرفتم. آیا پیچ و مهره‌های اتصال به باربند و بست‌های U شکل داخل بسته‌بندی هست؟",
        time: "۱۸:۲۰",
      },
      {
        id: "m2",
        sender: "support",
        text: "سلام و احترام جناب گندمی عزیز، بله؛ کیت کامل اتصالات فولادی ضدزنگ، ۸ عدد براکت و پیچ‌های استاندارد به همراه آچار مخصوص و نردبان تلسکوپی داخل محفظه چادر تعبیه شده است.",
        time: "۱۸:۲۵",
      },
      {
        id: "m3",
        sender: "user",
        text: "بسیار عالی، تست باز و بسته شدن جک‌ها هم عالی بود. ممنون از کیفیت بالای قطعات.",
        time: "۱۸:۲۸",
      },
      {
        id: "m4",
        sender: "support",
        text: "خواهش می‌کنیم، سفر آفرودی پرخاطره و لذت‌بخشی داشته باشید. گارانتی ۲۴ ماهه شاسی و هیدرولیک شما نیز از امروز فعال می‌باشد.",
        time: "۱۸:۳۰",
      },
    ],
  },
  {
    id: "TK-7312",
    title: "پیگیری ارسال و شماره بارنامه تسمه ریکاوری ۱۰ تن",
    department: "پیگیری مرسولات و انبار",
    status: "open",
    date: "دیروز ساعت ۱۱:۴۵",
    messages: [
      {
        id: "m1",
        sender: "user",
        text: "درود، سفارش تسمه ریکاوری و شگل‌های اسنچ ثبت شده بود، شماره بارنامه تیپاکس ارسال نشده.",
        time: "۱۱:۴۵",
      },
      {
        id: "m2",
        sender: "support",
        text: "سلام جناب محترم، مرسوله شما تحویل هاب مرکزی تیپاکس مشهد شده و کد رهگیری ۲۴ رقمی تا ساعات پایانی امروز پیامک خواهد شد.",
        time: "۱۲:۱۰",
      },
    ],
  },
]

interface PccTicketMessageRaw {
  id: string
  senderRole?: string
  message?: string
  createdAt?: string
}

interface PccTicketRaw {
  id: string
  ticketNumber?: string
  subject?: string
  department?: string
  status?: string
  createdAt?: string
  messages?: PccTicketMessageRaw[]
}

const DEPT_TO_ENUM: Record<string, string> = {
  "پشتیبانی فنی و نصب": "TECHNICAL",
  "پیگیری مرسولات و انبار": "SALES",
  "امور مالی و فاکتور": "FINANCE",
  "سوالات عمومی": "GENERAL",
}

const ENUM_TO_DEPT: Record<string, string> = {
  TECHNICAL: "پشتیبانی فنی و نصب",
  SALES: "پیگیری مرسولات و انبار",
  FINANCE: "امور مالی و فاکتور",
  GENERAL: "سوالات عمومی",
}

function TicketsContent() {
  const searchParams = useSearchParams()
  const isNewParam = searchParams.get("new") === "1"
  const { pccToken } = useAuth()

  const [tickets, setTickets] = useState<TicketItem[]>(INITIAL_TICKETS)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    isNewParam ? null : INITIAL_TICKETS[0].id
  )
  const [showNewForm, setShowNewForm] = useState<boolean>(isNewParam)

  // New ticket form states
  const [newTitle, setNewTitle] = useState("")
  const [newDepartment, setNewDepartment] = useState("پشتیبانی فنی و نصب")
  const [newDescription, setNewDescription] = useState("")

  // Chat message input
  const [replyText, setReplyText] = useState("")
  const chatBottomRef = useRef<HTMLDivElement>(null)

  // Load tickets from PCC if logged in
  useEffect(() => {
    if (!pccToken) return
    pccRequest<PccTicketRaw[] | { items?: PccTicketRaw[]; data?: PccTicketRaw[] }>("/support/tickets", {}, pccToken)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items || res?.data || []
        if (list.length > 0) {
          const mapped: TicketItem[] = list.map((t) => ({
            id: t.id,
            title: t.subject || "درخواست پشتیبانی",
            department: ENUM_TO_DEPT[t.department || "GENERAL"] || "پشتیبانی فنی و نصب",
            status: t.status === "ANSWERED" ? "answered" : t.status === "CLOSED" ? "closed" : "open",
            date: t.createdAt ? new Date(t.createdAt).toLocaleDateString("fa-IR") : "امروز",
            messages: Array.isArray(t.messages)
              ? t.messages.map((m) => ({
                  id: m.id,
                  sender: m.senderRole === "ADMIN" ? "support" : "user",
                  text: m.message || "",
                  time: m.createdAt
                    ? new Date(m.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
                    : "",
                }))
              : [],
          }))
          setTickets(mapped)
          if (!isNewParam) setSelectedTicketId(mapped[0].id)
        }
      })
      .catch(() => {})
  }, [pccToken, isNewParam])

  const activeTicket = tickets.find((t) => t.id === selectedTicketId)

  // Load full thread messages when selecting a PCC ticket
  useEffect(() => {
    if (!pccToken || !selectedTicketId || selectedTicketId.startsWith("TK-")) return
    pccRequest<PccTicketRaw>(`/support/tickets/${selectedTicketId}`, {}, pccToken)
      .then((t) => {
        if (Array.isArray(t?.messages)) {
          setTickets((prev) =>
            prev.map((item) =>
              item.id === selectedTicketId
                ? {
                    ...item,
                    messages: t.messages!.map((m) => ({
                      id: m.id,
                      sender: m.senderRole === "ADMIN" ? "support" : "user",
                      text: m.message || "",
                      time: m.createdAt
                        ? new Date(m.createdAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
                        : "",
                    })),
                  }
                : item
            )
          )
        }
      })
      .catch(() => {})
  }, [pccToken, selectedTicketId])

  // Auto scroll to chat bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [activeTicket?.messages.length, selectedTicketId])

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || !newDescription.trim()) return

    const tempId = `TK-${Math.floor(1000 + Math.random() * 9000)}`
    const newTicket: TicketItem = {
      id: tempId,
      title: newTitle.trim(),
      department: newDepartment,
      status: "open",
      date: "هم‌اکنون",
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: "user",
          text: newDescription.trim(),
          time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
        },
      ],
    }

    setTickets([newTicket, ...tickets])
    setSelectedTicketId(tempId)
    setShowNewForm(false)
    const subject = newTitle.trim()
    const message = newDescription.trim()
    setNewTitle("")
    setNewDescription("")

    if (pccToken) {
      try {
        const created = await pccRequest<PccTicketRaw>(
          "/support/tickets",
          {
            method: "POST",
            body: JSON.stringify({
              subject,
              message,
              department: DEPT_TO_ENUM[newDepartment] || "TECHNICAL",
            }),
          },
          pccToken
        )
        if (created?.id) {
          setTickets((prev) =>
            prev.map((t) => (t.id === tempId ? { ...t, id: created.id } : t))
          )
          setSelectedTicketId(created.id)
        }
      } catch {
        // Keep local ticket if PCC request fails
      }
    }
  }

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyText.trim() || !selectedTicketId) return

    const text = replyText.trim()
    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text,
      time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
    }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicketId
          ? {
              ...t,
              status: "open",
              messages: [...t.messages, newMsg],
            }
          : t
      )
    )

    setReplyText("")

    if (pccToken && !selectedTicketId.startsWith("TK-")) {
      try {
        await pccRequest(
          `/support/tickets/${selectedTicketId}/messages`,
          {
            method: "POST",
            body: JSON.stringify({ message: text }),
          },
          pccToken
        )
        return
      } catch {
        // Fall through to local ack
      }
    }

    // Simulate auto-acknowledgement in local/guest mode
    setTimeout(() => {
      const autoAck: Message = {
        id: `ack-${Date.now()}`,
        sender: "support",
        text: "پیام شما دریافت شد. کارشناس مربوطه به زودی پاسخ را برای شما ارسال خواهد نمود.",
        time: new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
      }
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicketId
            ? { ...t, status: "answered", messages: [...t.messages, autoAck] }
            : t
        )
      )
    }, 1500)
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between py-1">
        <Link
          href="/account/support"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت به پشتیبانی"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>

        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
          <MessageSquare className="w-4.5 h-4.5 text-red-600" />
          <span>پشتیبانی و گفتگوی آنلاین</span>
        </h1>

        <button
          type="button"
          onClick={() => {
            setShowNewForm(true)
            setSelectedTicketId(null)
          }}
          className="w-9 h-9 rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-colors shadow-xs"
          title="پیام جدید به پشتیبانی"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {showNewForm ? (
        /* Create New Support Request Form */
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-4 shadow-sm animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
            <h2 className="text-[13.5px] font-bold text-zinc-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-red-500" />
              <span>ارسال پیام جدید به پشتیبانی</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-zinc-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreateTicket} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                عنوان تیکت
              </label>
              <input
                type="text"
                placeholder="مثلاً: سوال در خصوص بست‌های چادر سقفی یا زمان ارسال"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="w-full h-11 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                دپارتمان مربوطه
              </label>
              <select
                value={newDepartment}
                onChange={(e) => setNewDepartment(e.target.value)}
                className="w-full h-11 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none"
              >
                <option value="پشتیبانی فنی و نصب">پشتیبانی فنی، راه‌اندازی و نصب</option>
                <option value="پیگیری مرسولات و انبار">پیگیری ارسال، بارنامه و کد رهگیری</option>
                <option value="گارانتی و خدمات پس از فروش">گارانتی ۲۴ ماهه و خدمات پس از فروش</option>
                <option value="مشاوره خرید آفرود">مشاوره تخصصی و پیش از خرید تجهیزات</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                توضیح تیکت و پیام شما
              </label>
              <textarea
                rows={4}
                placeholder="لطفاً شرح کامل سوال یا درخواست خود را بنویسید..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                required
                className="w-full p-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none resize-none leading-relaxed"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="flex-1 h-11 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-300 font-bold text-xs transition-colors"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-98"
              >
                <Send className="w-4 h-4" />
                <span>ارسال تیکت</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Tickets List Selector */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[12px] font-bold text-zinc-400">لیست تیکت‌های شما</span>
          <span className="text-[11px] text-zinc-500">{tickets.length} تیکت</span>
        </div>

        <div className="space-y-2">
          {tickets.map((t) => {
            const isSelected = t.id === selectedTicketId
            return (
              <div
                key={t.id}
                onClick={() => {
                  setSelectedTicketId(t.id)
                  setShowNewForm(false)
                }}
                className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? "bg-red-600/10 border-red-600 shadow-sm"
                    : "bg-zinc-900/90 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-num font-bold bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-md">
                      {t.id}
                    </span>
                    <span className="text-[10.5px] text-zinc-400">{t.department}</span>
                  </div>

                  <span
                    className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${
                      t.status === "answered"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                    }`}
                  >
                    {t.status === "answered" ? "پاسخ داده شده" : "در انتظار پاسخ"}
                  </span>
                </div>

                <h3 className={`text-[12.5px] font-bold truncate ${isSelected ? "text-red-400" : "text-zinc-200"}`}>
                  {t.title}
                </h3>
                <span className="text-[10px] text-zinc-500 mt-1 block">{t.date}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Interactive Chat View for Selected Ticket */}
      {activeTicket && !showNewForm && (
        <div className="rounded-2xl border border-zinc-800 bg-[#121215] overflow-hidden shadow-md flex flex-col min-h-[380px]">
          {/* Chat Header */}
          <div className="p-3.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-red-600/15 text-red-500 border border-red-500/30 flex items-center justify-center shrink-0">
                <Compass className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-zinc-100 truncate">{activeTicket.title}</h4>
                <span className="text-[10px] text-zinc-400">کارشناس فنی آروان آفرود</span>
              </div>
            </div>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold shrink-0">
              آنلاین
            </span>
          </div>

          {/* Chat Messages Body */}
          <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[320px] bg-zinc-950/60">
            {activeTicket.messages.map((m) => {
              const isUser = m.sender === "user"
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                      isUser
                        ? "bg-red-600 text-white rounded-tr-xs shadow-xs"
                        : "bg-zinc-850 border border-zinc-800 text-zinc-100 rounded-tl-xs"
                    }`}
                  >
                    {m.text}
                  </div>
                  <span className="text-[9.5px] text-zinc-500 mt-1 px-1">{m.time}</span>
                </div>
              )
            })}
            <div ref={chatBottomRef} />
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={handleSendReply}
            className="p-3 bg-zinc-900 border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="پاسخ خود را بنویسید..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="flex-1 h-10 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none"
            />
            <button
              type="submit"
              className="w-10 h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-colors shadow-xs shrink-0 active:scale-95"
              title="ارسال پیام"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default function TicketsPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-xs text-zinc-500">در حال بارگذاری پشتیبانی...</div>}>
      <TicketsContent />
    </React.Suspense>
  )
}
