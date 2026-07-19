import { FormEvent, useState } from 'react'
import { api, errorMessage } from '../api'

export default function ContactPage() {
  const initial = { full_name: '', email: '', phone: '', destination: '', travel_month: '', travellers: 2, message: '' }
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setStatus(''); setError('')
    try {
      await api.post('/inquiries', form)
      setStatus('Thank you. A travel specialist will review your request.')
      setForm(initial)
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="page-shell">
      <section className="page-hero"><div><span className="eyebrow light">Custom travel planning</span><h1>Let’s shape your journey</h1><p>Share the essentials. We’ll turn them into a realistic itinerary and clear quotation.</p></div></section>
      <section className="container contact-layout">
        <div><span className="eyebrow">Start a conversation</span><h2>Tell us what good travel looks like to you.</h2><p>Family holiday, honeymoon, student group, workation or adventure—we design around your dates, pace and priorities.</p>
          <div className="contact-points"><div><strong>Response time</strong><span>Within one business day</span></div><div><strong>Planning fee</strong><span>Free initial consultation</span></div><div><strong>Support</strong><span>Before, during and after travel</span></div></div>
        </div>
        <form className="panel form-stack" onSubmit={submit}>
          {status && <div className="alert success">{status}</div>}
          {error && <div className="alert error">{error}</div>}
          <div className="form-grid">
            <label>Full name<input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></label>
            <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
            <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
            <label>Destination<input value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="Ladakh, Kerala, Europe…" /></label>
            <label>Travel month<input value={form.travel_month} onChange={(e) => setForm({ ...form, travel_month: e.target.value })} placeholder="October 2026" /></label>
            <label>Travellers<input type="number" min="1" value={form.travellers} onChange={(e) => setForm({ ...form, travellers: Number(e.target.value) })} /></label>
          </div>
          <label>What would make this trip special?<textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></label>
          <button className="button">Send trip request</button>
        </form>
      </section>
    </div>
  )
}
