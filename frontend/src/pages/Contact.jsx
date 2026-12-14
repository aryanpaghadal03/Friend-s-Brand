import { useState } from 'react'
import api from '../services/api'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await api.post('/contact', form)
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not send your message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-2 lg:px-10 lg:py-24">
      <div>
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">We would love to hear from you</p>
        <h1 className="font-serif text-6xl tracking-[-0.05em]">Let's talk.</h1>
        <p className="mt-6 max-w-md text-sm leading-7 text-[#6d7d75]">
          Questions about a piece, an order, or just what to wear next? Send us a note.
        </p>
      </div>
      {sent ? (
        <p className="border-t border-[#19332c] pt-5 font-serif text-3xl">Your note is with us. Thank you.</p>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {[['name', 'Name'], ['email', 'Email'], ['subject', 'Subject']].map(([key, label]) => (
            <label key={key} className="block text-xs font-bold uppercase tracking-[0.14em]">
              {label}
              <input
                required
                type={key === 'email' ? 'email' : 'text'}
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
                className="mt-2 block w-full border-b border-[#19332c] bg-transparent py-3 text-sm font-normal normal-case tracking-normal outline-none"
              />
            </label>
          ))}
          <label className="block text-xs font-bold uppercase tracking-[0.14em]">
            Message
            <textarea
              required
              rows="5"
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              className="mt-2 block w-full resize-none border-b border-[#19332c] bg-transparent py-3 text-sm font-normal normal-case tracking-normal outline-none"
            />
          </label>
          {error && <p className="text-xs font-semibold text-[#c96e4b]">{error}</p>}
          <button
            disabled={submitting}
            className="bg-[#19332c] px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f6f2eb] disabled:opacity-50"
          >
            {submitting ? 'Sending...' : 'Send note'}
          </button>
        </form>
      )}
    </section>
  )
}
