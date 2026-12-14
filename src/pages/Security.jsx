import CredentialsForm from '../components/CredentialsForm'
import { useEffect, useState } from 'react'
import apiClient from '../api/client'

const panel = 'rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-7'
const button = 'rounded-lg border border-neutral-600 px-4 py-2.5 text-sm hover:bg-neutral-800 disabled:opacity-50'
const date = value => new Date(value).toLocaleString()

function bytes(value) {
  if (!Number.isFinite(value)) return 'Unavailable'
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB']
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' ' + units[unit]
}

function Database({ data }) {
  const total = data.storageBytes + data.indexBytes
  const metrics = [
    ['Allocated storage', total],
    ['Document storage', data.storageBytes],
    ['Index storage', data.indexBytes],
  ]
  return (
    <section className={panel}>
      <h2 className="text-xl font-semibold">MongoDB storage</h2>
      <p className="mt-1 text-sm text-neutral-400">Measured {date(data.measuredAt)}</p>
      <dl className="my-6 grid gap-5 sm:grid-cols-3">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-neutral-400">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">{bytes(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-neutral-400">
        Allocated storage includes documents and indexes. Uploaded images are stored separately on the server.
      </p>
      <table className="mt-7 w-full text-left text-sm tabular-nums">
        <caption className="mb-3 text-left text-base font-medium">Collections</caption>
        <thead className="text-neutral-400">
          <tr><th className="pb-3 font-normal">Name</th><th className="pb-3 text-right font-normal">Records</th><th className="pb-3 text-right font-normal">Data size</th></tr>
        </thead>
        <tbody>
          {data.collections.map(row => (
            <tr key={row.name} className="border-t border-neutral-800">
              <td className="break-all py-3 pr-2">{row.name}</td>
              <td className="text-right">{row.records?.toLocaleString() ?? '—'}</td>
              <td className="pl-2 text-right">{bytes(row.bytes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm text-neutral-400">Uncompressed document data totals {bytes(data.dataBytes)}.</p>
    </section>
  )
}

export default function Security() {
  const [storage, setStorage] = useState(null)
  const [account, setAccount] = useState(null)
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }
    setBusy(true)
    setMessage('')
    Promise.allSettled([
      apiClient.get('/api/admin/storage', options),
      apiClient.get('/api/admin/sessions', options),
    ]).then(([database, sessions]) => {
      if (controller.signal.aborted) return
      setStorage(database.value?.data ?? null)
      setAccount(sessions.value?.data ?? null)
      setBusy(false)
    })
    return () => controller.abort()
  }, [refresh])

  async function revokeOthers() {
    if (!window.confirm('Sign out every other session for this admin account?')) return
    setBusy(true)
    try {
      const response = await apiClient.delete('/api/admin/sessions/others')
      setAccount(response.data)
      setMessage('All other sessions have been signed out.')
    } catch {
      setMessage('Could not confirm sign-out. Refresh to check active sessions.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold sm:text-3xl">Database &amp; Security</h1>
          <button disabled={busy} className={button} onClick={() => setRefresh(value => value + 1)}>
            {busy ? 'Updating…' : 'Refresh'}
          </button>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            {account && <CredentialsForm key={account.email} email={account.email} />}
            {storage ? <Database data={storage} /> : <p className={panel} role="status">{busy ? 'Checking storage…' : 'Storage statistics unavailable. Refresh to retry.'}</p>}
          </div>
          <section className={panel}>
            <h2 className="text-xl font-semibold">Admin security</h2>
            {account ? <>
              <p className="mt-1 break-all text-sm text-neutral-400">{account.email}</p>
              <h3 className="my-5 font-medium">Active sessions ({account.sessions.length})</h3>
              <ul className="max-h-80 overflow-y-auto">
                {account.sessions.map((session, index) => (
                  <li key={index} className="border-t border-neutral-800 py-4 text-sm">
                    <strong>{session.isCurrent ? 'This session' : 'Other session'}</strong>
                    <p className="mt-2 text-neutral-400">Signed in {date(session.createdAt)}</p>
                    <p className="text-neutral-400">Expires {date(session.expiresAt)}</p>
                  </li>
                ))}
              </ul>
              <button className={button + ' mt-3 w-full'} disabled={busy || account.sessions.length < 2} onClick={revokeOthers}>Sign out other sessions</button>
            </> : <p className="mt-4 text-sm">{busy ? 'Checking sessions…' : 'Sessions unavailable. Refresh to retry.'}</p>}
            <p role="status" className="mt-3 text-sm">{message}</p>
          </section>
        </div>
      </main>
    </div>
  )
}
