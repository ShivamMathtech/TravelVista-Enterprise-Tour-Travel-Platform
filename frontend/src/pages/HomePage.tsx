import { ArrowRight, BadgeCheck, Headphones, Map, ShieldCheck, Sparkles } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import TourCard from '../components/TourCard'
import type { Tour } from '../types'

export default function HomePage() {
  const [tours, setTours] = useState<Tour[]>([])
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/tours/featured').then(({ data }) => setTours(data)).catch(() => setTours([]))
  }, [])

  const search = (event: FormEvent) => {
    event.preventDefault()
    navigate(`/tours${query ? `?search=${encodeURIComponent(query)}` : ''}`)
  }

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><Sparkles size={16} /> Carefully designed travel</div>
          <h1>Go farther.<br /><em>Feel more.</em></h1>
          <p>Curated journeys across India with thoughtful itineraries, trusted local partners and support that stays with you.</p>
          <form className="hero-search" onSubmit={search}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where would you like to go?" />
            <button className="button">Explore tours <ArrowRight size={18} /></button>
          </form>
          <div className="hero-trust">
            <span><BadgeCheck /> Transparent pricing</span>
            <span><ShieldCheck /> Verified partners</span>
            <span><Headphones /> Human support</span>
          </div>
        </div>
        <div className="hero-visual">
          <img src="/images/hero-travel.svg" alt="Illustrated mountain journey" />
          <div className="floating-card"><strong>4.9/5</strong><span>Traveller satisfaction</span></div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="eyebrow">Featured journeys</span><h2>Choose a story worth remembering</h2></div>
          <Link className="arrow-link" to="/tours">View all tours <ArrowRight size={18} /></Link>
        </div>
        <div className="tour-grid">{tours.map((tour) => <TourCard key={tour.id} tour={tour} />)}</div>
      </section>

      <section className="experience-band">
        <div className="container experience-grid">
          <div>
            <span className="eyebrow light">The TravelVista difference</span>
            <h2>Not just bookings.<br />Better journeys.</h2>
            <p>We combine practical planning with local insight, so every itinerary feels personal without becoming complicated.</p>
            <Link className="button light" to="/about">How we work</Link>
          </div>
          <div className="feature-list">
            <article><Map /><div><h3>Curated, not crowded</h3><p>Balanced itineraries with room to breathe, explore and connect.</p></div></article>
            <article><ShieldCheck /><div><h3>Clarity at every step</h3><p>Transparent inclusions, realistic schedules and reliable communication.</p></div></article>
            <article><Headphones /><div><h3>People when you need them</h3><p>Real support before, during and after your journey.</p></div></article>
          </div>
        </div>
      </section>

      <section className="section container testimonial-section">
        <span className="eyebrow">Traveller notes</span>
        <blockquote>“The itinerary felt organised without feeling rushed. Every transfer was smooth, and the local experiences were the highlight.”</blockquote>
        <div><strong>Aarav & Meera</strong><span>Himalayan Serenity Escape</span></div>
      </section>

      <section className="container callout">
        <div>
          <span className="eyebrow light">A journey built around you</span>
          <h2>Have a destination in mind?</h2>
          <p>Tell us your dates, group and travel style. Our team will shape a practical, transparent itinerary.</p>
        </div>
        <Link className="button light" to="/contact">Plan my custom trip <ArrowRight size={18} /></Link>
      </section>
    </>
  )
}
