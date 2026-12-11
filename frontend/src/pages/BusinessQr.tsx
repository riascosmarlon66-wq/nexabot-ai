import { useEffect, useMemo, useState } from 'react'
import QRCode from 'react-qr-code'
import { ArrowLeft, Copy, ExternalLink, QrCode } from 'lucide-react'

const apiBaseUrl = (import.meta.env.VITE_AGENT_API_URL || 'http://localhost:3001').replace(/\/$/, '')

type EntryInfo = {
  company: { name: string; sector?: string | null }
  agent: { name: string }
}

export default function BusinessQr() {
  const token = decodeURIComponent(window.location.pathname.replace(/^\/qr\//, ''))
  const [entry, setEntry] = useState<EntryInfo | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const chatUrl = useMemo(
    () => `${window.location.origin}/chat/${encodeURIComponent(token)}`,
    [token],
  )

  useEffect(() => {
    let active = true

    fetch(`${apiBaseUrl}/api/entry/${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || 'No fue posible cargar el negocio')
        return data
      })
      .then((data) => {
        if (active) setEntry(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Error inesperado')
      })

    return () => {
      active = false
    }
  }, [token])

  const copyLink = async () => {
    await navigator.clipboard.writeText(chatUrl)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <main className="min-h-screen bg-[#07110e] px-4 py-6 text-slate-100">
      <div className="mx-auto max-w-xl">
        <a href="/demo" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft size={17} />
          Volver
        </a>

        <section className="mt-6 rounded-3xl border border-emerald-400/15 bg-[#111b17] p-6 text-center shadow-2xl shadow-black/30">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-emerald-400/10 text-emerald-300">
            <QrCode size={28} />
          </div>

          <h1 className="text-2xl font-semibold">Código QR de VEKTOR AI</h1>

          {error && (
            <div className="mt-5 rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          {!error && !entry && <p className="mt-3 text-sm text-slate-400">Cargando negocio...</p>}

          {entry && (
            <>
              <p className="mt-2 text-sm text-slate-400">{entry.company.name}</p>

              <div className="mx-auto mt-6 w-fit rounded-2xl bg-white p-5">
                <QRCode
                  value={chatUrl}
                  size={240}
                  level="M"
                  title={`Abrir VEKTOR AI para ${entry.company.name}`}
                />
              </div>

              <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-slate-400">
                El cliente escanea este código y entra directamente a VEKTOR AI con el contexto de {entry.company.name}. No tendrá que escoger empresa.
              </p>

              <div className="mt-5 break-all rounded-xl border border-white/5 bg-black/20 px-3 py-3 text-xs text-slate-500">
                {chatUrl}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm hover:border-emerald-400/40"
                >
                  <Copy size={16} />
                  {copied ? 'Copiado' : 'Copiar enlace'}
                </button>

                <a
                  href={chatUrl}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-emerald-950 hover:bg-emerald-400"
                >
                  <ExternalLink size={16} />
                  Abrir chat
                </a>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
