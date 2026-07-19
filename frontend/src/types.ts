export type Role = 'ADMIN' | 'CUSTOMER'

export interface User {
  id: number
  full_name: string
  email: string
  phone?: string
  role: Role
  is_active: boolean
  created_at: string
}

export interface ItineraryDay {
  id?: number
  day_number: number
  title: string
  description: string
  meals?: string
  stay?: string
}

export interface Tour {
  id: number
  title: string
  slug: string
  destination: string
  country: string
  category: string
  summary: string
  description?: string
  duration_days: number
  price_per_person: number
  discount_percent: number
  max_group_size?: number
  available_slots: number
  difficulty: string
  start_location?: string
  image_url: string
  gallery?: string[]
  inclusions?: string[]
  exclusions?: string[]
  featured: boolean
  published: boolean
  average_rating: number
  review_count: number
  itinerary?: ItineraryDay[]
}

export interface Booking {
  id: number
  booking_reference: string
  tour_id: number
  tour_title: string
  tour_image_url: string
  travel_date: string
  travellers: number
  traveller_details: Array<{ full_name: string; age: number; gender?: string }>
  special_requests?: string
  total_amount: number
  booking_status: string
  payment_status: string
  payment_reference?: string
  created_at: string
}

export interface DashboardStats {
  total_revenue: number
  paid_revenue: number
  total_bookings: number
  confirmed_bookings: number
  total_customers: number
  published_tours: number
  open_inquiries: number
  average_booking_value: number
  recent_bookings: Booking[]
}
