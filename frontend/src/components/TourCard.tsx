import { ArrowRight, Clock3, MapPin, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Tour } from '../types'

export default function TourCard({ tour }: { tour: Tour }) {
  const price = tour.price_per_person * (1 - tour.discount_percent / 100)
  return (
    <article className="tour-card">
      <div className="tour-image-wrap">
        <img src={tour.image_url} alt={tour.title} className="tour-image" />
        <span className="tour-category">{tour.category}</span>
        {tour.discount_percent > 0 && <span className="discount-badge">Save {tour.discount_percent}%</span>}
      </div>
      <div className="tour-card-body">
        <div className="tour-meta">
          <span><MapPin size={16} />{tour.destination}</span>
          <span><Clock3 size={16} />{tour.duration_days} days</span>
        </div>
        <h3>{tour.title}</h3>
        <p>{tour.summary}</p>
        <div className="rating-row"><Star size={16} fill="currentColor" /> {tour.average_rating || 'New'} <span>({tour.review_count} reviews)</span></div>
        <div className="tour-card-footer">
          <div><small>From</small><strong>₹{Math.round(price).toLocaleString('en-IN')}</strong><span>/person</span></div>
          <Link className="arrow-link" to={`/tours/${tour.slug}`}>View journey <ArrowRight size={17} /></Link>
        </div>
      </div>
    </article>
  )
}
