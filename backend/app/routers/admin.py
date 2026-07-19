import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.dependencies import require_admin
from app.models import (
    Booking,
    BookingStatus,
    Inquiry,
    InquiryStatus,
    ItineraryDay,
    PaymentStatus,
    TourPackage,
    User,
    UserRole,
)
from app.schemas import (
    BookingAdminUpdate,
    BookingOut,
    DashboardStats,
    InquiryOut,
    InquiryUpdate,
    TourCreate,
    TourDetail,
    TourUpdate,
)
from app.services import serialize_booking, serialize_tour_detail


router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(require_admin)])


def assign_tour_fields(tour: TourPackage, payload: TourCreate | TourUpdate):
    data = payload.model_dump(exclude={"gallery", "inclusions", "exclusions", "itinerary"})
    for key, value in data.items():
        setattr(tour, key, value)
    tour.gallery_json = json.dumps(payload.gallery)
    tour.inclusions_json = json.dumps(payload.inclusions)
    tour.exclusions_json = json.dumps(payload.exclusions)
    tour.itinerary.clear()
    for item in payload.itinerary:
        tour.itinerary.append(ItineraryDay(**item.model_dump()))


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
    total_revenue = db.scalar(select(func.coalesce(func.sum(Booking.total_amount), 0))) or 0
    paid_revenue = db.scalar(
        select(func.coalesce(func.sum(Booking.total_amount), 0)).where(
            Booking.payment_status == PaymentStatus.PAID
        )
    ) or 0
    total_bookings = db.scalar(select(func.count(Booking.id))) or 0
    confirmed = db.scalar(
        select(func.count(Booking.id)).where(Booking.booking_status == BookingStatus.CONFIRMED)
    ) or 0
    customers = db.scalar(
        select(func.count(User.id)).where(User.role == UserRole.CUSTOMER)
    ) or 0
    published_tours = db.scalar(
        select(func.count(TourPackage.id)).where(TourPackage.published.is_(True))
    ) or 0
    open_inquiries = db.scalar(
        select(func.count(Inquiry.id)).where(
            Inquiry.status.in_([InquiryStatus.NEW, InquiryStatus.CONTACTED, InquiryStatus.QUALIFIED])
        )
    ) or 0
    recent = db.scalars(
        select(Booking).options(selectinload(Booking.tour))
        .order_by(Booking.created_at.desc())
        .limit(5)
    ).all()

    return DashboardStats(
        total_revenue=float(total_revenue),
        paid_revenue=float(paid_revenue),
        total_bookings=total_bookings,
        confirmed_bookings=confirmed,
        total_customers=customers,
        published_tours=published_tours,
        open_inquiries=open_inquiries,
        average_booking_value=round(float(total_revenue) / total_bookings, 2) if total_bookings else 0,
        recent_bookings=[serialize_booking(item) for item in recent],
    )


@router.get("/tours", response_model=list[TourDetail])
def admin_tours(db: Session = Depends(get_db)):
    tours = db.scalars(
        select(TourPackage).options(selectinload(TourPackage.itinerary))
        .order_by(TourPackage.created_at.desc())
    ).all()
    return [serialize_tour_detail(db, tour) for tour in tours]


@router.post("/tours", response_model=TourDetail, status_code=status.HTTP_201_CREATED)
def create_tour(payload: TourCreate, db: Session = Depends(get_db)):
    if db.scalar(select(TourPackage.id).where(TourPackage.slug == payload.slug)):
        raise HTTPException(status_code=409, detail="Slug already exists")
    tour = TourPackage()
    assign_tour_fields(tour, payload)
    db.add(tour)
    db.commit()
    db.refresh(tour)
    tour = db.scalar(
        select(TourPackage).options(selectinload(TourPackage.itinerary)).where(TourPackage.id == tour.id)
    )
    return serialize_tour_detail(db, tour)


@router.put("/tours/{tour_id}", response_model=TourDetail)
def update_tour(tour_id: int, payload: TourUpdate, db: Session = Depends(get_db)):
    tour = db.scalar(
        select(TourPackage).options(selectinload(TourPackage.itinerary)).where(TourPackage.id == tour_id)
    )
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    if db.scalar(
        select(TourPackage.id).where(TourPackage.slug == payload.slug, TourPackage.id != tour_id)
    ):
        raise HTTPException(status_code=409, detail="Slug already exists")
    assign_tour_fields(tour, payload)
    db.commit()
    db.refresh(tour)
    return serialize_tour_detail(db, tour)


@router.delete("/tours/{tour_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_tour(tour_id: int, db: Session = Depends(get_db)):
    tour = db.get(TourPackage, tour_id)
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    if db.scalar(select(Booking.id).where(Booking.tour_id == tour_id)):
        tour.published = False
    else:
        db.delete(tour)
    db.commit()


@router.get("/bookings", response_model=list[BookingOut])
def admin_bookings(
    booking_status: BookingStatus | None = None,
    db: Session = Depends(get_db),
):
    query = select(Booking).options(selectinload(Booking.tour)).order_by(Booking.created_at.desc())
    if booking_status:
        query = query.where(Booking.booking_status == booking_status)
    return [serialize_booking(item) for item in db.scalars(query).all()]


@router.patch("/bookings/{booking_id}", response_model=BookingOut)
def update_booking(
    booking_id: int,
    payload: BookingAdminUpdate,
    db: Session = Depends(get_db),
):
    booking = db.scalar(
        select(Booking).options(selectinload(Booking.tour)).where(Booking.id == booking_id)
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(booking, key, value)
    db.commit()
    db.refresh(booking)
    return serialize_booking(booking)


@router.get("/inquiries", response_model=list[InquiryOut])
def admin_inquiries(db: Session = Depends(get_db)):
    return db.scalars(select(Inquiry).order_by(Inquiry.created_at.desc())).all()


@router.patch("/inquiries/{inquiry_id}", response_model=InquiryOut)
def update_inquiry(
    inquiry_id: int,
    payload: InquiryUpdate,
    db: Session = Depends(get_db),
):
    inquiry = db.get(Inquiry, inquiry_id)
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(inquiry, key, value)
    db.commit()
    db.refresh(inquiry)
    return inquiry
