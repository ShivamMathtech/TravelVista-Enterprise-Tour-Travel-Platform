import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '../api'
import type { Tour } from '../types'

export default function BookingPage() {
  const { tourId } = useParams()
  const navigate = useNavigate()
  const [tour, setTour] = useState<Tour | null>(null)
  const [travelDate, setTravelDate] = useState('')
  const [travellers, setTravellers] = useState(1)
  const [details, setDetails] = useState([{ full_name: '', age: 25, gender: '' }])
  const [requests, setRequests] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/tours', { params: { page_size: 50 } }).then(({ data }) => {
      setTour(data.items.find((item: Tour) => item.id === Number(tourId)) || null)
    })
  }, [tourId])

  const updateCount = (count: number) => {
    setTravellers(count)
    setDetails((current) => Array.from(
      { length: count },
      (_, index) => current[index] || { full_name: '', age: 25, gender: '' },
    ))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLoading(true); setError('')
    try {
      await api.post('/bookings', {
        tour_id: Number(tourId),
        travel_date: travelDate,
        travellers,
        traveller_details: details,
        special_requests: requests || null,
        simulate_payment: true,
      })
      navigate('/dashboard', { state: { message: 'Booking confirmed successfully.' } })
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }

  const price = tour ? tour.price_per_person * (1 - tour.discount_percent / 100) * travellers : 0

  return (
    <div className="page-shell">
      <section className="page-hero compact"><span className="eyebrow light">Secure reservation</span><h1>Book your journey</h1><p>{tour?.title || 'Loading tour details…'}</p></section>
      <section className="container booking-layout">
        <form className="panel form-stack" onSubmit={submit}>
          {error && <div className="alert error">{error}</div>}
          <div className="form-grid">
            <label>Travel date<input type="date" min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} value={travelDate} onChange={(e) => setTravelDate(e.target.value)} required /></label>
            <label>Travellers
              <select value={travellers} onChange={(e) => updateCount(Number(e.target.value))}>
                {Array.from({ length: Math.min(10, tour?.available_slots || 10) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
              </select>
            </label>
          </div>
          <h3>Traveller details</h3>
          {details.map((person, index) => (
            <div className="traveller-row" key={index}>
              <label>Traveller {index + 1}<input placeholder="Full name" value={person.full_name} onChange={(e) => setDetails(details.map((p, i) => i === index ? { ...p, full_name: e.target.value } : p))} required /></label>
              <label>Age<input type="number" min="1" max="120" value={person.age} onChange={(e) => setDetails(details.map((p, i) => i === index ? { ...p, age: Number(e.target.value) } : p))} required /></label>
              <label>Gender<select value={person.gender} onChange={(e) => setDetails(details.map((p, i) => i === index ? { ...p, gender: e.target.value } : p))}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select></label>
            </div>
          ))}
          <label>Special requests<textarea value={requests} onChange={(e) => setRequests(e.target.value)} rows={4} placeholder="Dietary needs, accessibility, room preference…" /></label>
          <div className="alert info">This project uses a simulated successful payment. Connect your real payment provider on the backend before production.</div>
          <button className="button" disabled={loading}>{loading ? 'Confirming…' : 'Confirm and pay (demo)'}</button>
        </form>

        <aside className="panel order-summary">
          <h3>Booking summary</h3>
          {tour && <>
            <img src={tour.image_url} alt={tour.title} />
            <h4>{tour.title}</h4><p>{tour.duration_days} days · {tour.destination}</p>
            <div className="summary-line"><span>₹{Math.round(tour.price_per_person * (1 - tour.discount_percent / 100)).toLocaleString('en-IN')} × {travellers}</span><strong>₹{Math.round(price).toLocaleString('en-IN')}</strong></div>
            <div className="summary-total"><span>Total</span><strong>₹{Math.round(price).toLocaleString('en-IN')}</strong></div>
          </>}
        </aside>
      </section>
    </div>
  )
}
