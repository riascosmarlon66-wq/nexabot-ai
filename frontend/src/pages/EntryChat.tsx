import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, Check, LoaderCircle, Send } from 'lucide-react'

type ChatMessage = { role: 'user' | 'assistant'; content: string; time: string }

type EntryInfo = {
  company: { name: string; sector?: string | null }
  agent: { name: string }
}

const apiBaseUrl = (import.meta.env.VITE_AGENT_API_URL || 'http://localhost:3001').replace(/\/$/, '')

function nowLabel() {
  return new Intl.DateTimeFormat('es-CO', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date())
}

export default function EntryChat() {
  const token = decodeURIComponent(window.location.pathname.replace(/^\/chat\//, ''))
  const [entry, setEntry] = useState<EntryInfo | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const context = useMemo(
    () =>
      messages
        .slice(-10)
        .map((item) => `${item.role === 'user' ? 'Cliente' : 'Asistente'}: ${item.content}`)
        .join('\n'),
    [messages],
  )

  useEffect(() => {
    fetch(`${apiBaseUrl}/api/entry/${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || 'Punto de entrada no disponible')
        return data
      })
      .then((data: EntryInfo) => {
        setEntry(data)
        setMessages([
          {
            role: 'assistant',
            content: `Hola 👋 Soy VEKTOR AI de ${data.company.name}. ¿En qué puedo ayudarte?`,
            time: nowLabel(),
          },
        ])
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : 'Error inesperado')
      })
  }, [token])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (event: FormEvent) => {
    event.preventDefault()
    const message = input.trim()
    if (!message || loading || !entry) return

    const previousContext = context
    setMessages((current) => [...current, { role: 'user', content: message, time: nowLabel() }])
    setInput('')
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${apiBaseUrl}/api/entry/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entryToken: token,
          message,
          context: previousContext,
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'No fue posible conectar con VEKTOR AI')

      setMessages((current) => [
        ...current,
        { role: 'assistant', content: data.response, time: nowLabel() },
      ])
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#07110e] p-3 text-slate-100">
      <div className="mx-auto flex min-h-[calc(100vh-24px)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-400/10 bg-[#0b1411] shadow-2xl shadow-black/35">
        <header className="flex items-center gap-3 border-b border-white/5 bg-[#18241f] px-4 py-3">
          <div className="relative grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-[#21332b]">
            <img src="/ai-robot.png" alt="VEKTOR AI" className="h-12 w-12 object-contain" />
            <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-[#18241f] bg-emerald-400" />
          </div>
          <div>
            <div className="font-semibold">VEKTOR AI</div>
            <div className="text-xs text-slate-400">
              {entry ? `${entry.company.name} · en línea` : 'Conectando...'}
            </div>
          </div>
        </header>

        <section className="flex-1 space-y-2.5 overflow-y-auto px-3 py-5 sm:px-5">
          {messages.map((item, index) => (
            <div key={`${item.role}-${index}`} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={item.role === 'user'
                ? 'max-w-[84%] rounded-xl rounded-tr-sm bg-[#005c4b] px-3.5 py-2.5 text-sm leading-5 shadow'
                : 'max-w-[84%] rounded-xl rounded-tl-sm bg-[#202c27] px-3.5 py-2.5 text-sm leading-5 shadow'}>
                <div className="whitespace-pre-line">{item.content}</div>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  {item.time}
                  {item.role === 'user' && <Check size={12} className="text-sky-300" />}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#202c27] px-3.5 py-2.5 text-sm text-slate-400">
                <LoaderCircle size={15} className="animate-spin text-emerald-300" />
                VEKTOR AI está escribiendo...
              </div>
            </div>
          )}

          {error && (
            <div className="mx-auto max-w-xl rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <div ref={endRef} />
        </section>

        <form onSubmit={sendMessage} className="border-t border-white/5 bg-[#18241f] p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Reservas"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-slate-400"
            >
              <CalendarDays size={20} />
            </button>

            <input
              id="vektor-message"
              name="message"
              autoComplete="off"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Escribe un mensaje"
              disabled={loading || !entry}
              className="min-w-0 flex-1 rounded-full border border-white/5 bg-[#24332d] px-4 py-3 text-sm text-white placeholder:text-slate-500"
            />

            <button
              type="submit"
              disabled={loading || !entry || !input.trim()}
              aria-label="Enviar"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-emerald-500 text-emerald-950 disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
