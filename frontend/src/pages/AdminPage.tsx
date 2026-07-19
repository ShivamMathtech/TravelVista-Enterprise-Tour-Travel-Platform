import { BookOpen, CircleDollarSign, Compass, MessageSquareMore, Plus, Users } from 'lucide-react'
import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { api, errorMessage } from '../api'
import type { Booking, DashboardStats, Tour } from '../types'

type Inquiry = {
  id: number
  full_name: string
  email: string
  destination?: string
  message: string
  status: string
  created_at: string
}

type TourForm = {
  title: string
  slug: string
  destination: string
  country: string
  category: string
  summary: string
  description: string
  duration_days: number
  price_per_person: number
  discount_percent: number
  max_group_size: number
  available_slots: number
  difficulty: string
  start_location: string
  image_url: string
  featured: boolean
  published: boolean
  gallery: string[]
  inclusions: string[]
  exclusions: string[]
  itinerary: Array<{ day_number: number; title: string; description: string; meals?: string; stay?: string }>
}

const emptyTour: TourForm = {
  title: '',
  slug: '',
  destination: '',
  country: 'India',
  category: 'Adventure',
  summary: '',
  description: '',
  duration_days: 5,
  price_per_person: 25000,
  discount_percent: 0,
  max_group_size: 15,
  available_slots: 15,
  difficulty: 'Easy',
  start_location: '',
  image_url: '/images/default-tour.svg',
  featured: false,
  published: true,
  gallery: [],
  inclusions: ['Accommodation', 'Breakfast', 'Transfers'],
  exclusions: ['Flights', 'Personal expenses'],
  itinerary: [{ day_number: 1, title: 'Arrival', description: 'Arrival, transfer and orientation.' }],
}

export default function AdminPage() {
  const [tab, setTab] = useState<'overview' | 'tours' | 'bookings' | 'inquiries'>('overview')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [tours, setTours] = useState<Tour[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [tourForm, setTourForm] = useState<TourForm>(emptyTour)
  const [error, setError] = useState('')

  const load = async () => {
    try {
      const [s, t, b, i] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/tours'),
        api.get('/admin/bookings'),
        api.get('/admin/inquiries'),
      ])
      setStats(s.data)
      setTours(t.data)
      setBookings(b.data)
      setInquiries(i.data)
      setError('')
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  useEffect(() => { load() }, [])

  const editTour = (tour: Tour) => {
    setEditingId(tour.id)
    setTourForm({
      title: tour.title,
      slug: tour.slug,
      destination: tour.destination,
      country: tour.country,
      category: tour.category,
      summary: tour.summary,
      description: tour.description || '',
      duration_days: tour.duration_days,
      price_per_person: tour.price_per_person,
      discount_percent: tour.discount_percent,
      max_group_size: tour.max_group_size || 15,
      available_slots: tour.available_slots,
      difficulty: tour.difficulty,
      start_location: tour.start_location || '',
      image_url: tour.image_url,
      featured: tour.featured,
      published: tour.published,
      gallery: tour.gallery || [],
      inclusions: tour.inclusions || [],
      exclusions: tour.exclusions || [],
      itinerary: (tour.itinerary || []).map(({ day_number, title, description, meals, stay }) => ({
        day_number, title, description, meals, stay,
      })),
    })
    setShowForm(true)
  }

  const saveTour = async (event: FormEvent) => {
    event.preventDefault()
    try {
      if (editingId) await api.put(`/admin/tours/${editingId}`, tourForm)
      else await api.post('/admin/tours', tourForm)
      setShowForm(false)
      setEditingId(null)
      setTourForm(emptyTour)
      load()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const removeTour = async (id: number) => {
    if (!confirm('Delete this tour? Existing-booking tours will be unpublished instead.')) return
    try {
      await api.delete(`/admin/tours/${id}`)
      load()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const updateBooking = async (id: number, booking_status: string) => {
    await api.patch(`/admin/bookings/${id}`, { booking_status })
    load()
  }

  const updateInquiry = async (id: number, status: string) => {
    await api.patch(`/admin/inquiries/${id}`, { status })
    load()
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="brand light-brand"><span className="brand-mark">TV</span><strong>TravelVista Ops</strong></div>
        <button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}><Compass />Overview</button>
        <button className={tab === 'tours' ? 'active' : ''} onClick={() => setTab('tours')}><BookOpen />Tour inventory</button>
        <button className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}><CircleDollarSign />Bookings</button>
        <button className={tab === 'inquiries' ? 'active' : ''} onClick={() => setTab('inquiries')}><MessageSquareMore />Inquiries</button>
      </aside>

      <section className="admin-content">
        <div className="admin-topbar">
          <div><span className="eyebrow">Operations console</span><h1>{tab.charAt(0).toUpperCase() + tab.slice(1)}</h1></div>
          {tab === 'tours' && <button className="button" onClick={() => { setEditingId(null); setTourForm(emptyTour); setShowForm(true) }}><Plus />Add tour</button>}
        </div>

        {error && <div className="alert error">{error}</div>}

        {tab === 'overview' && stats && <>
          <div className="stats-grid">
            <Stat icon={<CircleDollarSign />} label="Paid revenue" value={`₹${Math.round(stats.paid_revenue).toLocaleString('en-IN')}`} />
            <Stat icon={<BookOpen />} label="Bookings" value={stats.total_bookings} />
            <Stat icon={<Users />} label="Customers" value={stats.total_customers} />
            <Stat icon={<Compass />} label="Published tours" value={stats.published_tours} />
            <Stat icon={<MessageSquareMore />} label="Open inquiries" value={stats.open_inquiries} />
          </div>
          <div className="admin-panel"><h2>Recent bookings</h2><BookingTable bookings={stats.recent_bookings} onStatus={updateBooking} /></div>
        </>}

        {tab === 'tours' && <div className="admin-panel"><div className="admin-table-wrap">
          <table>
            <thead><tr><th>Tour</th><th>Destination</th><th>Price</th><th>Slots</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{tours.map((tour) => <tr key={tour.id}>
              <td><strong>{tour.title}</strong><small>{tour.duration_days} days · {tour.category}</small></td>
              <td>{tour.destination}</td>
              <td>₹{tour.price_per_person.toLocaleString('en-IN')}</td>
              <td>{tour.available_slots}</td>
              <td><span className={`status ${tour.published ? 'confirmed' : 'cancelled'}`}>{tour.published ? 'Published' : 'Draft'}</span></td>
              <td><button className="table-action" onClick={() => editTour(tour)}>Edit</button><button className="table-action danger" onClick={() => removeTour(tour.id)}>Delete</button></td>
            </tr>)}</tbody>
          </table>
        </div></div>}

        {tab === 'bookings' && <div className="admin-panel"><BookingTable bookings={bookings} onStatus={updateBooking} /></div>}

        {tab === 'inquiries' && <div className="admin-panel"><div className="admin-table-wrap">
          <table>
            <thead><tr><th>Lead</th><th>Destination</th><th>Message</th><th>Status</th></tr></thead>
            <tbody>{inquiries.map((item) => <tr key={item.id}>
              <td><strong>{item.full_name}</strong><small>{item.email}</small></td>
              <td>{item.destination || 'Flexible'}</td>
              <td className="message-cell">{item.message}</td>
              <td><select value={item.status} onChange={(e) => updateInquiry(item.id, e.target.value)}><option>NEW</option><option>CONTACTED</option><option>QUALIFIED</option><option>CLOSED</option></select></td>
            </tr>)}</tbody>
          </table>
        </div></div>}

        {showForm && <div className="modal-backdrop">
          <form className="modal form-stack" onSubmit={saveTour}>
            <div className="modal-head"><h2>{editingId ? 'Edit tour' : 'Add tour'}</h2><button type="button" className="text-button" onClick={() => setShowForm(false)}>Close</button></div>
            <div className="form-grid">
              <label>Title<input value={tourForm.title} onChange={(e) => {
                const title = e.target.value
                const slug = editingId ? tourForm.slug : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                setTourForm({ ...tourForm, title, slug })
              }} required /></label>
              <label>Slug<input value={tourForm.slug} onChange={(e) => setTourForm({ ...tourForm, slug: e.target.value })} required /></label>
              <label>Destination<input value={tourForm.destination} onChange={(e) => setTourForm({ ...tourForm, destination: e.target.value })} required /></label>
              <label>Category<select value={tourForm.category} onChange={(e) => setTourForm({ ...tourForm, category: e.target.value })}><option>Adventure</option><option>Nature</option><option>Heritage</option><option>Honeymoon</option><option>Workation</option></select></label>
              <label>Duration days<input type="number" min="1" value={tourForm.duration_days} onChange={(e) => setTourForm({ ...tourForm, duration_days: Number(e.target.value) })} /></label>
              <label>Price/person<input type="number" min="1" value={tourForm.price_per_person} onChange={(e) => setTourForm({ ...tourForm, price_per_person: Number(e.target.value) })} /></label>
              <label>Available slots<input type="number" min="0" value={tourForm.available_slots} onChange={(e) => setTourForm({ ...tourForm, available_slots: Number(e.target.value) })} /></label>
              <label>Start location<input value={tourForm.start_location} onChange={(e) => setTourForm({ ...tourForm, start_location: e.target.value })} required /></label>
            </div>
            <label>Summary<textarea rows={2} value={tourForm.summary} onChange={(e) => setTourForm({ ...tourForm, summary: e.target.value })} required /></label>
            <label>Description<textarea rows={4} value={tourForm.description} onChange={(e) => setTourForm({ ...tourForm, description: e.target.value })} required /></label>
            <div className="checkbox-row">
              <label><input type="checkbox" checked={tourForm.featured} onChange={(e) => setTourForm({ ...tourForm, featured: e.target.checked })} /> Featured</label>
              <label><input type="checkbox" checked={tourForm.published} onChange={(e) => setTourForm({ ...tourForm, published: e.target.checked })} /> Published</label>
            </div>
            <button className="button">Save tour</button>
          </form>
        </div>}
      </section>
    </div>
  )
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return <article className="stat-card"><div>{icon}</div><span>{label}</span><strong>{value}</strong></article>
}

function BookingTable({ bookings, onStatus }: { bookings: Booking[]; onStatus: (id: number, status: string) => void }) {
  return <div className="admin-table-wrap"><table>
    <thead><tr><th>Reference</th><th>Tour</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
    <tbody>{bookings.map((booking) => <tr key={booking.id}>
      <td><strong>{booking.booking_reference}</strong><small>{booking.payment_status}</small></td>
      <td>{booking.tour_title}</td>
      <td>{new Date(booking.travel_date).toLocaleDateString()}</td>
      <td>₹{booking.total_amount.toLocaleString('en-IN')}</td>
      <td><select value={booking.booking_status} onChange={(e) => onStatus(booking.id, e.target.value)}><option>PENDING</option><option>CONFIRMED</option><option>CANCELLED</option><option>COMPLETED</option></select></td>
    </tr>)}</tbody>
  </table></div>
}
