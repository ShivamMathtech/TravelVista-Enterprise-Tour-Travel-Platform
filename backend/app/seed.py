import copy
import json
from datetime import date, timedelta

from sqlalchemy import select

from app.core.security import hash_password
from app.database import Base, SessionLocal, engine
from app.models import (
    Booking,
    BookingStatus,
    ItineraryDay,
    PaymentStatus,
    Review,
    TourPackage,
    User,
    UserRole,
)
from app.services import booking_reference, payment_reference


TOURS = [
    {
        "title": "Himalayan Serenity Escape",
        "slug": "himalayan-serenity-escape",
        "destination": "Uttarakhand",
        "country": "India",
        "category": "Nature",
        "summary": "A curated journey through Mussoorie, Rishikesh and the Himalayan foothills with comfortable stays and guided experiences.",
        "description": "Experience mountain mornings, riverside calm and meaningful local culture on a balanced itinerary designed for families, couples and first-time Himalayan travellers. The package includes private transfers, selected meals, guided sightseeing and flexible leisure time.",
        "duration_days": 6,
        "price_per_person": 24999,
        "discount_percent": 12,
        "max_group_size": 18,
        "available_slots": 18,
        "difficulty": "Easy",
        "start_location": "Dehradun Airport / Railway Station",
        "image_url": "/images/himalaya.svg",
        "gallery": ["/images/himalaya.svg", "/images/river.svg"],
        "inclusions": ["5 nights accommodation", "Daily breakfast", "Private transfers", "Guided local experiences", "Listed sightseeing"],
        "exclusions": ["Flights or trains", "Personal expenses", "Travel insurance", "Unlisted activities"],
        "featured": True,
        "itinerary": [
            (1, "Arrival in Dehradun", "Meet your coordinator and transfer to Mussoorie. Evening at leisure.", "Dinner", "Mussoorie"),
            (2, "Mussoorie highlights", "Visit Kempty Falls, Camel's Back Road and Landour with a local guide.", "Breakfast", "Mussoorie"),
            (3, "Rishikesh transfer", "Scenic drive to Rishikesh, riverfront walk and evening Ganga Aarti.", "Breakfast", "Rishikesh"),
            (4, "Adventure and wellness", "Choose rafting, yoga or a guided waterfall hike.", "Breakfast", "Rishikesh"),
            (5, "Haridwar and local culture", "Explore Haridwar and enjoy a curated local food experience.", "Breakfast", "Rishikesh"),
            (6, "Departure", "Breakfast and transfer to Dehradun for onward travel.", "Breakfast", None),
        ],
    },
    {
        "title": "Royal Rajasthan Heritage Trail",
        "slug": "royal-rajasthan-heritage-trail",
        "destination": "Rajasthan",
        "country": "India",
        "category": "Heritage",
        "summary": "Discover Jaipur, Jodhpur and Udaipur through forts, palaces, artisan neighbourhoods and premium heritage stays.",
        "description": "This heritage circuit combines iconic architecture with intimate cultural experiences. Explore royal forts, meet artisan communities, taste regional cuisine and stay in carefully selected properties that preserve Rajasthan's character.",
        "duration_days": 8,
        "price_per_person": 42999,
        "discount_percent": 8,
        "max_group_size": 16,
        "available_slots": 16,
        "difficulty": "Easy",
        "start_location": "Jaipur Airport / Railway Station",
        "image_url": "/images/rajasthan.svg",
        "gallery": ["/images/rajasthan.svg"],
        "inclusions": ["7 nights accommodation", "Breakfast", "Intercity transport", "Local guides", "Monument entries"],
        "exclusions": ["Airfare", "Unlisted meals", "Tips", "Travel insurance"],
        "featured": True,
        "itinerary": [
            (1, "Jaipur arrival", "Hotel check-in and an evening orientation walk.", "Dinner", "Jaipur"),
            (2, "Amber and old city", "Amber Fort, City Palace, Jantar Mantar and bazaar walk.", "Breakfast", "Jaipur"),
            (3, "Jaipur to Jodhpur", "Drive to Jodhpur with a curated roadside stop.", "Breakfast", "Jodhpur"),
            (4, "The Blue City", "Mehrangarh Fort, Jaswant Thada and blue-lane walk.", "Breakfast", "Jodhpur"),
            (5, "Jodhpur to Udaipur", "Travel via Ranakpur and arrive by evening.", "Breakfast", "Udaipur"),
            (6, "Udaipur lakes and palaces", "City Palace, boat ride and heritage market.", "Breakfast", "Udaipur"),
            (7, "Artisan experience", "Meet miniature painters and textile artisans; farewell dinner.", "Breakfast, Dinner", "Udaipur"),
            (8, "Departure", "Transfer to Udaipur airport or railway station.", "Breakfast", None),
        ],
    },
    {
        "title": "Kerala Backwaters & Hills",
        "slug": "kerala-backwaters-and-hills",
        "destination": "Kerala",
        "country": "India",
        "category": "Honeymoon",
        "summary": "Tea gardens, wildlife, backwater cruising and coastal cuisine across Munnar, Thekkady and Alleppey.",
        "description": "A slow, scenic South India journey ideal for couples and families. Enjoy misty tea-country drives, a responsible wildlife experience, a private houseboat stay and carefully selected regional cuisine.",
        "duration_days": 7,
        "price_per_person": 36999,
        "discount_percent": 10,
        "max_group_size": 12,
        "available_slots": 12,
        "difficulty": "Easy",
        "start_location": "Kochi Airport",
        "image_url": "/images/kerala.svg",
        "gallery": ["/images/kerala.svg", "/images/river.svg"],
        "inclusions": ["6 nights accommodation", "Private cab", "Breakfast", "Houseboat meals", "Sightseeing"],
        "exclusions": ["Flights", "Optional activities", "Personal expenses", "Insurance"],
        "featured": True,
        "itinerary": [
            (1, "Kochi to Munnar", "Drive through waterfalls and plantations.", None, "Munnar"),
            (2, "Munnar tea country", "Tea museum, viewpoints and guided plantation walk.", "Breakfast", "Munnar"),
            (3, "Munnar leisure", "Flexible day for nature walks, spa or local exploration.", "Breakfast", "Munnar"),
            (4, "Thekkady", "Spice plantation and cultural performance.", "Breakfast", "Thekkady"),
            (5, "Alleppey houseboat", "Private houseboat cruise through backwater villages.", "All meals", "Houseboat"),
            (6, "Kochi heritage", "Fort Kochi, galleries and sunset waterfront walk.", "Breakfast", "Kochi"),
            (7, "Departure", "Airport transfer after breakfast.", "Breakfast", None),
        ],
    },
    {
        "title": "Ladakh High-Altitude Adventure",
        "slug": "ladakh-high-altitude-adventure",
        "destination": "Ladakh",
        "country": "India",
        "category": "Adventure",
        "summary": "A carefully acclimatised route through Leh, Nubra Valley and Pangong Lake with expert ground support.",
        "description": "Built for responsible high-altitude travel, this expedition balances acclimatisation, dramatic landscapes and reliable support. The programme includes oxygen support, trained drivers and conservative travel pacing.",
        "duration_days": 9,
        "price_per_person": 48999,
        "discount_percent": 5,
        "max_group_size": 14,
        "available_slots": 14,
        "difficulty": "Moderate",
        "start_location": "Leh Airport",
        "image_url": "/images/ladakh.svg",
        "gallery": ["/images/ladakh.svg", "/images/himalaya.svg"],
        "inclusions": ["8 nights stay", "Breakfast and dinner", "SUV transport", "Permits", "Oxygen support"],
        "exclusions": ["Flights", "Medical evacuation", "Lunch", "Personal gear"],
        "featured": True,
        "itinerary": [
            (1, "Arrival and acclimatisation", "Airport pickup and complete rest.", "Dinner", "Leh"),
            (2, "Leh local circuit", "Shanti Stupa, Leh Palace and market at a relaxed pace.", "Breakfast, Dinner", "Leh"),
            (3, "Sham Valley", "Indus confluence, monasteries and village visit.", "Breakfast, Dinner", "Leh"),
            (4, "Nubra via Khardung La", "Cross the high pass with safety stops.", "Breakfast, Dinner", "Nubra"),
            (5, "Nubra exploration", "Villages, dunes and optional camel experience.", "Breakfast, Dinner", "Nubra"),
            (6, "Pangong Lake", "Scenic drive and lakeside sunset.", "Breakfast, Dinner", "Pangong"),
            (7, "Return to Leh", "Return through changing mountain landscapes.", "Breakfast, Dinner", "Leh"),
            (8, "Buffer day", "Flexible weather buffer and optional experiences.", "Breakfast, Dinner", "Leh"),
            (9, "Departure", "Airport transfer.", "Breakfast", None),
        ],
    },
    {
        "title": "Goa Workation & Coastal Discovery",
        "slug": "goa-workation-coastal-discovery",
        "destination": "Goa",
        "country": "India",
        "category": "Workation",
        "summary": "A productive coastal stay with reliable workspace, curated local experiences and flexible weekday scheduling.",
        "description": "Designed for remote professionals and creators, this workation provides dependable workspace, comfortable long-stay accommodation, airport transfers and optional community experiences without overloading the schedule.",
        "duration_days": 10,
        "price_per_person": 31999,
        "discount_percent": 15,
        "max_group_size": 20,
        "available_slots": 20,
        "difficulty": "Easy",
        "start_location": "Goa International Airport",
        "image_url": "/images/goa.svg",
        "gallery": ["/images/goa.svg"],
        "inclusions": ["9 nights stay", "Breakfast", "Workspace access", "Airport transfer", "Two experiences"],
        "exclusions": ["Flights", "Daily lunch and dinner", "Scooter rental", "Personal expenses"],
        "featured": False,
        "itinerary": [
            (1, "Arrival", "Airport transfer, check-in and workspace orientation.", None, "North Goa"),
            (2, "Focused workday", "Workday with evening community meetup.", "Breakfast", "North Goa"),
            (3, "Heritage evening", "Work followed by a guided heritage walk.", "Breakfast", "North Goa"),
            (4, "Focused workday", "Dedicated workday and optional sunset activity.", "Breakfast", "North Goa"),
            (5, "South Goa discovery", "Full-day coastal and village excursion.", "Breakfast", "North Goa"),
            (6, "Flexible work", "Workspace access and optional wellness session.", "Breakfast", "North Goa"),
            (7, "Food trail", "Workday followed by regional food trail.", "Breakfast", "North Goa"),
            (8, "Leisure", "Free day for beaches, cafés or personal projects.", "Breakfast", "North Goa"),
            (9, "Closing meetup", "Final workday and community dinner.", "Breakfast", "North Goa"),
            (10, "Departure", "Checkout and airport transfer.", "Breakfast", None),
        ],
    },
    {
        "title": "Meghalaya Waterfalls Expedition",
        "slug": "meghalaya-waterfalls-expedition",
        "destination": "Meghalaya",
        "country": "India",
        "category": "Adventure",
        "summary": "Cloud forests, living root bridges, crystal rivers and locally hosted experiences across Meghalaya.",
        "description": "Explore one of India's most distinctive landscapes with experienced local hosts. The itinerary includes moderate treks, village stays, responsible nature access and enough buffer for changing mountain weather.",
        "duration_days": 7,
        "price_per_person": 38999,
        "discount_percent": 7,
        "max_group_size": 12,
        "available_slots": 12,
        "difficulty": "Moderate",
        "start_location": "Guwahati Airport",
        "image_url": "/images/meghalaya.svg",
        "gallery": ["/images/meghalaya.svg", "/images/river.svg"],
        "inclusions": ["6 nights stay", "Transport", "Breakfast and dinner", "Local guides", "Entries"],
        "exclusions": ["Flights", "Lunch", "Personal trekking gear", "Insurance"],
        "featured": False,
        "itinerary": [
            (1, "Guwahati to Shillong", "Meet the team and drive to Shillong.", "Dinner", "Shillong"),
            (2, "Shillong surroundings", "Waterfalls, viewpoints and local market.", "Breakfast, Dinner", "Shillong"),
            (3, "Cherrapunji", "Caves, falls and scenic plateau routes.", "Breakfast, Dinner", "Cherrapunji"),
            (4, "Living root bridge trek", "Guided trek with safety briefing.", "Breakfast, Dinner", "Cherrapunji"),
            (5, "Dawki and village stay", "Crystal river experience and village-hosted evening.", "Breakfast, Dinner", "Dawki"),
            (6, "Return to Shillong", "Scenic return with cultural stops.", "Breakfast, Dinner", "Shillong"),
            (7, "Departure", "Drive to Guwahati airport.", "Breakfast", None),
        ],
    },
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = db.scalar(select(User).where(User.email == "admin@travelvista.com"))
        if not admin:
            admin = User(
                full_name="TravelVista Administrator",
                email="admin@travelvista.com",
                phone="+91-9999999999",
                password_hash=hash_password("Admin@123"),
                role=UserRole.ADMIN,
            )
            db.add(admin)

        traveler = db.scalar(select(User).where(User.email == "traveler@example.com"))
        if not traveler:
            traveler = User(
                full_name="Demo Traveler",
                email="traveler@example.com",
                phone="+91-8888888888",
                password_hash=hash_password("Traveler@123"),
                role=UserRole.CUSTOMER,
            )
            db.add(traveler)
        db.flush()

        if not db.scalar(select(TourPackage.id).limit(1)):
            created = []
            for source in TOURS:
                item = copy.deepcopy(source)
                itinerary = item.pop("itinerary")
                gallery = item.pop("gallery")
                inclusions = item.pop("inclusions")
                exclusions = item.pop("exclusions")
                tour = TourPackage(
                    **item,
                    gallery_json=json.dumps(gallery),
                    inclusions_json=json.dumps(inclusions),
                    exclusions_json=json.dumps(exclusions),
                )
                tour.itinerary = [
                    ItineraryDay(day_number=d, title=t, description=desc, meals=meals, stay=stay)
                    for d, t, desc, meals, stay in itinerary
                ]
                db.add(tour)
                created.append(tour)
            db.flush()

            demo_booking = Booking(
                booking_reference=booking_reference(),
                user_id=traveler.id,
                tour_id=created[0].id,
                travel_date=date.today() + timedelta(days=45),
                travellers=2,
                traveller_details_json=json.dumps([
                    {"full_name": "Demo Traveler", "age": 27, "gender": "Male"},
                    {"full_name": "Guest Traveler", "age": 26, "gender": "Female"},
                ]),
                total_amount=round(created[0].price_per_person * (1 - created[0].discount_percent / 100) * 2, 2),
                booking_status=BookingStatus.CONFIRMED,
                payment_status=PaymentStatus.PAID,
                payment_reference=payment_reference(),
            )
            created[0].available_slots -= 2
            db.add(demo_booking)
            db.add(Review(
                user_id=traveler.id,
                tour_id=created[0].id,
                rating=5,
                title="Beautifully organised",
                comment="The itinerary was balanced, the support team was responsive, and every major detail was handled professionally.",
            ))

        db.commit()
        print("TravelVista database seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
