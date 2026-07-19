import { Search, SlidersHorizontal } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, errorMessage } from '../api'
import TourCard from '../components/TourCard'
import type { Tour } from '../types'

export default function ToursPage() {
  const [params, setParams] = useSearchParams()
  const [items, setItems] = useState<Tour[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(params.get('search') || '')

  useEffect(() => {
    setLoading(true)
    api.get('/tours', { params: Object.fromEntries(params.entries()) })
      .then(({ data }) => {
        setItems(data.items)
        setTotal(data.total)
        setPages(data.pages)
        setError('')
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false))
  }, [params])

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.set('page', '1')
    setParams(next)
  }

  const applySearch = (event: FormEvent) => {
    event.preventDefault()
    setFilter('search', search)
  }

  const page = Number(params.get('page') || 1)

  return (
    <div className="page-shell">
      <section className="page-hero compact">
        <span className="eyebrow light">Find your next journey</span>
        <h1>Explore all tours</h1>
        <p>Filter by travel style, destination, duration and budget.</p>
      </section>

      <section className="container catalogue-layout">
        <aside className="filters-panel">
          <h3><SlidersHorizontal size={19} /> Filters</h3>
          <label>Travel style
            <select value={params.get('category') || ''} onChange={(e) => setFilter('category', e.target.value)}>
              <option value="">All styles</option><option>Adventure</option><option>Nature</option><option>Heritage</option><option>Honeymoon</option><option>Workation</option>
            </select>
          </label>
          <label>Difficulty
            <select value={params.get('difficulty') || ''} onChange={(e) => setFilter('difficulty', e.target.value)}>
              <option value="">Any level</option><option>Easy</option><option>Moderate</option><option>Challenging</option>
            </select>
          </label>
          <label>Maximum duration
            <select value={params.get('max_duration') || ''} onChange={(e) => setFilter('max_duration', e.target.value)}>
              <option value="">Any duration</option><option value="5">Up to 5 days</option><option value="7">Up to 7 days</option><option value="10">Up to 10 days</option>
            </select>
          </label>
          <label>Maximum price
            <select value={params.get('max_price') || ''} onChange={(e) => setFilter('max_price', e.target.value)}>
              <option value="">Any budget</option><option value="30000">Under ₹30,000</option><option value="40000">Under ₹40,000</option><option value="50000">Under ₹50,000</option>
            </select>
          </label>
          <button className="text-button" onClick={() => { setSearch(''); setParams({}) }}>Clear all filters</button>
        </aside>

        <div className="catalogue-main">
          <div className="catalogue-toolbar">
            <form className="inline-search" onSubmit={applySearch}>
              <Search size={18} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search destination or tour" />
            </form>
            <select value={params.get('sort') || 'featured'} onChange={(e) => setFilter('sort', e.target.value)}>
              <option value="featured">Recommended</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="newest">Newest</option>
            </select>
          </div>
          <p className="results-count">{total} journeys found</p>
          {loading ? <div className="empty-state">Loading journeys…</div> :
            error ? <div className="alert error">{error}</div> :
            items.length ? <div className="tour-grid two-col">{items.map((tour) => <TourCard key={tour.id} tour={tour} />)}</div> :
            <div className="empty-state">No tours match these filters.</div>}
          {pages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => setFilter('page', String(page - 1))}>Previous</button>
              <span>Page {page} of {pages}</span>
              <button disabled={page >= pages} onClick={() => setFilter('page', String(page + 1))}>Next</button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
