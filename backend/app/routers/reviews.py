from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Booking, BookingStatus, Review, TourPackage, User
from app.schemas import ReviewCreate, ReviewOut


router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.post("", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    payload: ReviewCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if not db.get(TourPackage, payload.tour_id):
        raise HTTPException(status_code=404, detail="Tour not found")

    eligible = db.scalar(
        select(Booking.id).where(
            Booking.user_id == user.id,
            Booking.tour_id == payload.tour_id,
            Booking.booking_status.in_([BookingStatus.CONFIRMED, BookingStatus.COMPLETED]),
        )
    )
    if not eligible:
        raise HTTPException(status_code=403, detail="Only customers with a confirmed booking can review this tour")

    review = Review(
        user_id=user.id,
        tour_id=payload.tour_id,
        rating=payload.rating,
        title=payload.title,
        comment=payload.comment,
    )
    db.add(review)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="You have already reviewed this tour")
    db.refresh(review)
    return ReviewOut(
        id=review.id,
        rating=review.rating,
        title=review.title,
        comment=review.comment,
        reviewer_name=user.full_name,
        created_at=review.created_at,
    )
