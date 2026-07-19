import { CalendarDays, Check, Clock3, MapPin, ShieldCheck, Star, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, errorMessage } from '../api'
import type { Tour } from '../types'

type Review = { id: number; rating: number; title: string; comment: string; reviewer_name: string; created_at: string }

export default function TourDetailPage() {
  const { slug } = useParams()
  const [tour, setTour] = useState<Tour | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api.get(`/tours/${slug}`).then(({ data }) => {
      setTour(data)
      return api.get(`/tours/${data.id}/reviews`)
    }).then(({ data }) => setReviews(data))
      .catch((e) => setError(errorMessage(e)))
  }, [slug])

  if (error) return <div className="container section"><div className="alert error">{error}</div></div>
  if (!tour) return <div className="container section"><div className="empty-state">Loading journey…</div></div>

  const price = tour.price_per_person * (1 - tour.discount_percent / 100)

  return (
    <div className="detail-page">
      <section className="detail-hero">
        <img src={tour.image_url} alt={tour.title} />
        <div className="detail-overlay"><div className="container">
          <span className="tour-category">{tour.category}</span>
          <h1>{tour.title}</h1>
          <div className="detail-meta">
            <span><MapPin />{tour.destination}, {tour.country}</span>
            <span><Clock3 />{tour.duration_days} days</span>
            <span><Star fill="currentColor" />{tour.average_rating || 'New'} ({tour.review_count})</span>
          </div>
        </div></div>
      </section>

      <section className="container detail-layout">
        <div className="detail-main">
          <div className="detail-summary">
            <h2>Journey overview</h2>
            <p>{tour.description}</p>
            <div className="facts-grid">
              <div><CalendarDays /><span>Duration<strong>{tour.duration_days} days</strong></span></div>
              <div><Users /><span>Group size<strong>Up to {tour.max_group_size}</strong></span></div>
              <div><MapPin /><span>Starts at<strong>{tour.start_location}</strong></span></div>
              <div><ShieldCheck /><span>Difficulty<strong>{tour.difficulty}</strong></span></div>
            </div>
          </div>

          <section>
            <h2>Day-by-day itinerary</h2>
            <div className="timeline">
              {tour.itinerary?.map((day) => (
                <article key={day.day_number}>
                  <div className="timeline-day">Day {day.day_number}</div>
                  <div><h3>{day.title}</h3><p>{day.description}</p><small>{[day.meals && `Meals: ${day.meals}`, day.stay && `Stay: ${day.stay}`].filter(Boolean).join(' · ')}</small></div>
                </article>
              ))}
            </div>
          </section>

          <section className="included-grid">
            <div><h2>What's included</h2>{tour.inclusions?.map((item) => <p key={item}><Check />{item}</p>)}</div>
            <div><h2>Not included</h2>{tour.exclusions?.map((item) => <p key={item}><X />{item}</p>)}</div>
          </section>

          <section>
            <h2>Traveller reviews</h2>
            {reviews.length ? <div className="review-list">{reviews.map((review) => (
              <article key={review.id}>
                <div className="rating-row">{Array.from({ length: review.rating }).map((_, i) => <Star key={i} size={16} fill="currentColor" />)}</div>
                <h3>{review.title}</h3><p>{review.comment}</p>
                <small>{review.reviewer_name} · {new Date(review.created_at).toLocaleDateString()}</small>
              </article>
            ))}</div> : <div className="empty-state">No reviews yet.</div>}
          </section>
        </div>

        <aside className="booking-card">
          <span>Starting from</span>
          <div className="price-line">₹{Math.round(price).toLocaleString('en-IN')}<small>/person</small></div>
          {tour.discount_percent > 0 && <p><del>₹{tour.price_per_person.toLocaleString('en-IN')}</del> Save {tour.discount_percent}%</p>}
          <div className="booking-info">
            <span>Available slots<strong>{tour.available_slots}</strong></span>
            <span>Secure booking<strong>Instant confirmation</strong></span>
          </div>
          <Link className="button full" to={`/book/${tour.id}`}>Book this journey</Link>
          <Link className="button secondary full" to="/contact">Ask a travel expert</Link>
          <small>No hidden platform fee in this demo.</small>
        </aside>
      </section>
    </div>
  )
}
