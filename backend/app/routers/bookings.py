import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Booking, BookingStatus, PaymentStatus, TourPackage, User
from app.schemas import BookingCreate, BookingOut
from app.services import booking_reference, calculate_discounted_price, payment_reference, serialize_booking


router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tour = db.scalar(
        select(TourPackage).where(
            TourPackage.id == payload.tour_id,
            TourPackage.published.is_(True),
        )
    )
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    if tour.available_slots < payload.travellers:
        raise HTTPException(status_code=409, detail="Not enough available slots")
    if payload.traveller_details and len(payload.traveller_details) != payload.travellers:
        raise HTTPException(status_code=422, detail="Traveller details must match traveller count")

    booking = Booking(
        booking_reference=booking_reference(),
        user_id=user.id,
        tour_id=tour.id,
        travel_date=payload.travel_date,
        travellers=payload.travellers,
        traveller_details_json=json.dumps([item.model_dump() for item in payload.traveller_details]),
        special_requests=payload.special_requests,
        total_amount=round(calculate_discounted_price(tour) * payload.travellers, 2),
        booking_status=BookingStatus.CONFIRMED if payload.simulate_payment else BookingStatus.PENDING,
        payment_status=PaymentStatus.PAID if payload.simulate_payment else PaymentStatus.PENDING,
        payment_reference=payment_reference() if payload.simulate_payment else None,
    )
    tour.available_slots -= payload.travellers
    db.add(booking)
    db.commit()
    db.refresh(booking)
    booking.tour = tour
    return serialize_booking(booking)


@router.get("/me", response_model=list[BookingOut])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    bookings = db.scalars(
        select(Booking).options(selectinload(Booking.tour))
        .where(Booking.user_id == user.id)
        .order_by(Booking.created_at.desc())
    ).all()
    return [serialize_booking(booking) for booking in bookings]


@router.get("/{booking_id}", response_model=BookingOut)
def booking_detail(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = db.scalar(
        select(Booking).options(selectinload(Booking.tour)).where(
            Booking.id == booking_id,
            Booking.user_id == user.id,
        )
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return serialize_booking(booking)


@router.patch("/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    booking = db.scalar(
        select(Booking).options(selectinload(Booking.tour)).where(
            Booking.id == booking_id,
            Booking.user_id == user.id,
        )
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.booking_status in {BookingStatus.CANCELLED, BookingStatus.COMPLETED}:
        raise HTTPException(status_code=409, detail="Booking cannot be cancelled")

    booking.booking_status = BookingStatus.CANCELLED
    if booking.payment_status == PaymentStatus.PAID:
        booking.payment_status = PaymentStatus.REFUNDED
    booking.tour.available_slots += booking.travellers
    db.commit()
    db.refresh(booking)
    return serialize_booking(booking)
