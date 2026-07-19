import { BadgeCheck, HeartHandshake, Leaf, Users } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="page-shell">
      <section className="page-hero"><div><span className="eyebrow light">Our approach</span><h1>Travel should feel considered.</h1><p>Not rushed. Not confusing. Not built around hidden compromises.</p></div></section>
      <section className="container about-story">
        <div><span className="eyebrow">Why TravelVista</span><h2>We design for the experience between the landmarks.</h2></div>
        <div><p>A strong itinerary is more than a list of places. It respects travel time, energy, weather, local communities and the reason someone chose to travel.</p><p>This enterprise reference project demonstrates how a modern travel company can bring catalogue, bookings, customer service and operations into one platform.</p></div>
      </section>
      <section className="container value-grid">
        <article><BadgeCheck /><h3>Transparent by default</h3><p>Clear prices, inclusions, exclusions and booking states.</p></article>
        <article><HeartHandshake /><h3>Human support</h3><p>Technology for speed, people for judgment and care.</p></article>
        <article><Leaf /><h3>Responsible pace</h3><p>Itineraries that reduce unnecessary rushing and respect destinations.</p></article>
        <article><Users /><h3>Trusted network</h3><p>Supplier quality, local expertise and consistent standards.</p></article>
      </section>
    </div>
  )
}
