import json
from uuid import uuid4

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Booking, Review, TourPackage
from app.schemas import BookingOut, TourDetail, TourListItem


def calculate_discounted_price(tour: TourPackage) -> float:
    return round(tour.price_per_person * (1 - tour.discount_percent / 100), 2)


def tour_rating(db: Session, tour_id: int) -> tuple[float, int]:
    avg, count = db.execute(
        select(func.avg(Review.rating), func.count(Review.id)).where(
            Review.tour_id == tour_id, Review.approved.is_(True)
        )
    ).one()
    return round(float(avg or 0), 1), int(count or 0)


def serialize_tour_list(db: Session, tour: TourPackage) -> TourListItem:
    avg, count = tour_rating(db, tour.id)
    return TourListItem(
        id=tour.id,
        title=tour.title,
        slug=tour.slug,
        destination=tour.destination,
        country=tour.country,
        category=tour.category,
        summary=tour.summary,
        duration_days=tour.duration_days,
        price_per_person=tour.price_per_person,
        discount_percent=tour.discount_percent,
        available_slots=tour.available_slots,
        difficulty=tour.difficulty,
        image_url=tour.image_url,
        featured=tour.featured,
        published=tour.published,
        average_rating=avg,
        review_count=count,
    )


def serialize_tour_detail(db: Session, tour: TourPackage) -> TourDetail:
    base = serialize_tour_list(db, tour).model_dump()
    return TourDetail(
        **base,
        description=tour.description,
        max_group_size=tour.max_group_size,
        start_location=tour.start_location,
        gallery=json.loads(tour.gallery_json or "[]"),
        inclusions=json.loads(tour.inclusions_json or "[]"),
        exclusions=json.loads(tour.exclusions_json or "[]"),
        itinerary=tour.itinerary,
        created_at=tour.created_at,
        updated_at=tour.updated_at,
    )


def booking_reference() -> str:
    return f"TV-{uuid4().hex[:10].upper()}"


def payment_reference() -> str:
    return f"PAY-{uuid4().hex[:12].upper()}"


def serialize_booking(booking: Booking) -> BookingOut:
    return BookingOut(
        id=booking.id,
        booking_reference=booking.booking_reference,
        tour_id=booking.tour_id,
        tour_title=booking.tour.title,
        tour_image_url=booking.tour.image_url,
        travel_date=booking.travel_date,
        travellers=booking.travellers,
        traveller_details=json.loads(booking.traveller_details_json or "[]"),
        special_requests=booking.special_requests,
        total_amount=booking.total_amount,
        booking_status=booking.booking_status,
        payment_status=booking.payment_status,
        payment_reference=booking.payment_reference,
        created_at=booking.created_at,
    )
