# API overview

Base path: `/api/v1`

## Authentication
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

## Catalogue
- `GET /tours`
- `GET /tours/featured`
- `GET /tours/{slug}`
- `GET /tours/{tour_id}/reviews`

## Customer workflows
- `POST /bookings`
- `GET /bookings/me`
- `GET /bookings/{id}`
- `PATCH /bookings/{id}/cancel`
- `POST /reviews`
- `POST /inquiries`

## Admin workflows
- `GET /admin/dashboard`
- `GET/POST /admin/tours`
- `PUT/DELETE /admin/tours/{id}`
- `GET /admin/bookings`
- `PATCH /admin/bookings/{id}`
- `GET /admin/inquiries`
- `PATCH /admin/inquiries/{id}`
