import { CalendarDays, MapPin, ReceiptText, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api, errorMessage } from '../api'
import { useAuth } from '../context/AuthContext'
import type { Booking } from '../types'

export default function DashboardPage() {
  const { user } = useAuth()
  const location = useLocation()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [error, setError] = useState('')

  const load = () => api.get('/bookings/me')
    .then(({ data }) => setBookings(data))
    .catch((e) => setError(errorMessage(e)))

  useEffect(() => { load() }, [])

  const cancel = async (id: number) => {
    if (!confirm('Cancel this booking?')) return
    try {
      await api.patch(`/bookings/${id}/cancel`)
      load()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="page-shell">
      <section className="page-hero compact"><span className="eyebrow light">Customer dashboard</span><h1>Hello, {user?.full_name.split(' ')[0]}</h1><p>Manage your bookings, payments and travel dates.</p></section>
      <section className="container section">
        {(location.state as { message?: string })?.message && <div className="alert success">{(location.state as { message?: string }).message}</div>}
        {error && <div className="alert error">{error}</div>}
        <div className="section-heading"><div><span className="eyebrow">Your journeys</span><h2>Bookings</h2></div></div>
        {bookings.length ? <div className="booking-list">{bookings.map((booking) => (
          <article className="booking-item" key={booking.id}>
            <img src={booking.tour_image_url} alt={booking.tour_title} />
            <div className="booking-body">
              <div className="booking-title-row">
                <div><small>{booking.booking_reference}</small><h3>{booking.tour_title}</h3></div>
                <span className={`status ${booking.booking_status.toLowerCase()}`}>{booking.booking_status}</span>
              </div>
              <div className="booking-facts">
                <span><CalendarDays />{new Date(booking.travel_date).toLocaleDateString()}</span>
                <span><Users />{booking.travellers} traveller(s)</span>
                <span><ReceiptText />₹{booking.total_amount.toLocaleString('en-IN')}</span>
                <span><MapPin />Payment: {booking.payment_status}</span>
              </div>
              {!['CANCELLED', 'COMPLETED'].includes(booking.booking_status) && <button className="text-button danger" onClick={() => cancel(booking.id)}>Cancel booking</button>}
            </div>
          </article>
        ))}</div> : <div className="empty-state">You have no bookings yet.</div>}
      </section>
    </div>
  )
}
