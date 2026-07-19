import math

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Review, TourPackage
from app.schemas import PaginatedTours, ReviewOut, TourDetail, TourListItem
from app.services import serialize_tour_detail, serialize_tour_list


router = APIRouter(prefix="/tours", tags=["Tours"])


@router.get("", response_model=PaginatedTours)
def list_tours(
    search: str | None = None,
    destination: str | None = None,
    category: str | None = None,
    difficulty: str | None = None,
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    max_duration: int | None = Query(default=None, ge=1),
    sort: str = Query(default="featured", pattern="^(featured|price_asc|price_desc|newest)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=9, ge=1, le=50),
    db: Session = Depends(get_db),
):
    filters = [TourPackage.published.is_(True)]
    if search:
        term = f"%{search.strip()}%"
        filters.append(or_(
            TourPackage.title.ilike(term),
            TourPackage.destination.ilike(term),
            TourPackage.summary.ilike(term),
        ))
    if destination:
        filters.append(TourPackage.destination.ilike(f"%{destination.strip()}%"))
    if category:
        filters.append(TourPackage.category == category)
    if difficulty:
        filters.append(TourPackage.difficulty == difficulty)
    if min_price is not None:
        filters.append(TourPackage.price_per_person >= min_price)
    if max_price is not None:
        filters.append(TourPackage.price_per_person <= max_price)
    if max_duration is not None:
        filters.append(TourPackage.duration_days <= max_duration)

    total = db.scalar(select(func.count(TourPackage.id)).where(*filters)) or 0
    order = {
        "featured": (TourPackage.featured.desc(), TourPackage.created_at.desc()),
        "price_asc": (TourPackage.price_per_person.asc(),),
        "price_desc": (TourPackage.price_per_person.desc(),),
        "newest": (TourPackage.created_at.desc(),),
    }[sort]
    tours = db.scalars(
        select(TourPackage).where(*filters).order_by(*order)
        .offset((page - 1) * page_size).limit(page_size)
    ).all()
    return PaginatedTours(
        items=[serialize_tour_list(db, tour) for tour in tours],
        total=total,
        page=page,
        page_size=page_size,
        pages=max(1, math.ceil(total / page_size)),
    )


@router.get("/featured", response_model=list[TourListItem])
def featured_tours(db: Session = Depends(get_db)):
    tours = db.scalars(
        select(TourPackage).where(
            TourPackage.published.is_(True),
            TourPackage.featured.is_(True),
        ).limit(6)
    ).all()
    return [serialize_tour_list(db, tour) for tour in tours]


@router.get("/{slug}", response_model=TourDetail)
def tour_detail(slug: str, db: Session = Depends(get_db)):
    tour = db.scalar(
        select(TourPackage).options(selectinload(TourPackage.itinerary)).where(
            TourPackage.slug == slug,
            TourPackage.published.is_(True),
        )
    )
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    return serialize_tour_detail(db, tour)


@router.get("/{tour_id}/reviews", response_model=list[ReviewOut])
def tour_reviews(tour_id: int, db: Session = Depends(get_db)):
    reviews = db.scalars(
        select(Review).options(selectinload(Review.user)).where(
            Review.tour_id == tour_id,
            Review.approved.is_(True),
        ).order_by(Review.created_at.desc())
    ).all()
    return [
        ReviewOut(
            id=review.id,
            rating=review.rating,
            title=review.title,
            comment=review.comment,
            reviewer_name=review.user.full_name,
            created_at=review.created_at,
        )
        for review in reviews
    ]
