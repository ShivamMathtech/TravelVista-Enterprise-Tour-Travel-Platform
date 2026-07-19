from datetime import date, datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models import BookingStatus, InquiryStatus, PaymentStatus, UserRole


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(ORMModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str | None
    role: UserRole
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ItineraryItem(BaseModel):
    day_number: int = Field(ge=1, le=60)
    title: str = Field(min_length=2, max_length=180)
    description: str = Field(min_length=5)
    meals: str | None = None
    stay: str | None = None


class ItineraryOut(ORMModel):
    id: int
    day_number: int
    title: str
    description: str
    meals: str | None
    stay: str | None


class TourBase(BaseModel):
    title: str = Field(min_length=3, max_length=180)
    slug: str = Field(min_length=3, max_length=200, pattern=r"^[a-z0-9-]+$")
    destination: str = Field(min_length=2, max_length=120)
    country: str = Field(default="India", max_length=120)
    category: str = Field(default="Adventure", max_length=80)
    summary: str = Field(min_length=20, max_length=500)
    description: str = Field(min_length=50)
    duration_days: int = Field(ge=1, le=60)
    price_per_person: float = Field(gt=0)
    discount_percent: float = Field(default=0, ge=0, le=90)
    max_group_size: int = Field(default=15, ge=1, le=100)
    available_slots: int = Field(default=15, ge=0, le=1000)
    difficulty: str = Field(default="Easy", max_length=30)
    start_location: str = Field(min_length=2, max_length=160)
    image_url: str = Field(default="/images/default-tour.svg", max_length=500)
    gallery: list[str] = Field(default_factory=list)
    inclusions: list[str] = Field(default_factory=list)
    exclusions: list[str] = Field(default_factory=list)
    featured: bool = False
    published: bool = True
    itinerary: list[ItineraryItem] = Field(default_factory=list)


class TourCreate(TourBase):
    pass


class TourUpdate(TourBase):
    pass


class TourListItem(ORMModel):
    id: int
    title: str
    slug: str
    destination: str
    country: str
    category: str
    summary: str
    duration_days: int
    price_per_person: float
    discount_percent: float
    available_slots: int
    difficulty: str
    image_url: str
    featured: bool
    published: bool
    average_rating: float = 0
    review_count: int = 0


class TourDetail(TourListItem):
    description: str
    max_group_size: int
    start_location: str
    gallery: list[str]
    inclusions: list[str]
    exclusions: list[str]
    itinerary: list[ItineraryOut]
    created_at: datetime
    updated_at: datetime


class PaginatedTours(BaseModel):
    items: list[TourListItem]
    total: int
    page: int
    page_size: int
    pages: int


class Traveller(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    age: int = Field(ge=1, le=120)
    gender: str | None = Field(default=None, max_length=30)


class BookingCreate(BaseModel):
    tour_id: int
    travel_date: date
    travellers: int = Field(ge=1, le=20)
    traveller_details: list[Traveller] = Field(default_factory=list)
    special_requests: str | None = Field(default=None, max_length=1000)
    simulate_payment: bool = True

    @field_validator("travel_date")
    @classmethod
    def date_must_be_future(cls, value: date):
        if value <= date.today():
            raise ValueError("Travel date must be in the future")
        return value


class BookingOut(ORMModel):
    id: int
    booking_reference: str
    tour_id: int
    tour_title: str
    tour_image_url: str
    travel_date: date
    travellers: int
    traveller_details: list[dict[str, Any]]
    special_requests: str | None
    total_amount: float
    booking_status: BookingStatus
    payment_status: PaymentStatus
    payment_reference: str | None
    created_at: datetime


class BookingAdminUpdate(BaseModel):
    booking_status: BookingStatus | None = None
    payment_status: PaymentStatus | None = None
    payment_reference: str | None = Field(default=None, max_length=120)


class ReviewCreate(BaseModel):
    tour_id: int
    rating: int = Field(ge=1, le=5)
    title: str = Field(min_length=3, max_length=160)
    comment: str = Field(min_length=10, max_length=2000)


class ReviewOut(ORMModel):
    id: int
    rating: int
    title: str
    comment: str
    reviewer_name: str
    created_at: datetime


class InquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    destination: str | None = Field(default=None, max_length=120)
    travel_month: str | None = Field(default=None, max_length=50)
    travellers: int | None = Field(default=None, ge=1, le=100)
    message: str = Field(min_length=10, max_length=3000)


class InquiryOut(ORMModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str | None
    destination: str | None
    travel_month: str | None
    travellers: int | None
    message: str
    status: InquiryStatus
    assigned_to: str | None
    internal_notes: str | None
    created_at: datetime


class InquiryUpdate(BaseModel):
    status: InquiryStatus | None = None
    assigned_to: str | None = Field(default=None, max_length=120)
    internal_notes: str | None = Field(default=None, max_length=2000)


class DashboardStats(BaseModel):
    total_revenue: float
    paid_revenue: float
    total_bookings: int
    confirmed_bookings: int
    total_customers: int
    published_tours: int
    open_inquiries: int
    average_booking_value: float
    recent_bookings: list[BookingOut]
