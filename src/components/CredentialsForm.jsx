import { apiErrorMessage } from '../api/errors'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import apiClient from '../api/client'

const inputStyle = 'mt-2 block w-full rounded-lg border border-gray-700 bg-black px-3 py-2.5 text-base'

export default function CredentialsForm({ email }) {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const newPassword = fields.get('newPassword')
    if (newPassword !== fields.get('confirmPassword')) {
      setError('The new passwords don’t match.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await apiClient.put('/api/auth/credentials', {
        email: fields.get('email').trim(),
        currentPassword: fields.get('currentPassword'),
        newPassword: newPassword || undefined,
      })
      localStorage.removeItem('adminToken')
      navigate('/login', { replace: true, state: { credentialsChanged: true } })
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not confirm the change. Please check your connection.'))
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-7">
      <h2 className="text-xl font-semibold">Change email or password</h2>
      <p className="mt-2 text-sm text-neutral-400">To change only your email, leave both new password fields blank.</p>
      <fieldset disabled={saving} className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
        <label>Admin email
          <input className={inputStyle} name="email" type="email" autoComplete="username" defaultValue={email} required maxLength={254} />
        </label>
        <label>Current password
          <input className={inputStyle} name="currentPassword" type="password" autoComplete="current-password" required />
        </label>
        <label>New password
          <input className={inputStyle} name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} placeholder="10–128 characters" />
        </label>
        <label>Confirm new password
          <input className={inputStyle} name="confirmPassword" type="password" autoComplete="new-password" maxLength={128} />
        </label>
      </fieldset>
      {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
      <p className="my-4 text-sm text-neutral-400">Saving signs you out of all sessions, including this one.</p>
      <button disabled={saving} className="rounded-lg bg-blue-600 px-5 py-3 text-sm text-white disabled:opacity-50">
        {saving ? 'Saving…' : 'Save changes and sign out'}
      </button>
    </form>
  )
}
