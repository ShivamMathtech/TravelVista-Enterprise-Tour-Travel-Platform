def auth_header(client):
    response = client.post("/api/v1/auth/register", json={
        "full_name": "Test User",
        "email": "test@example.com",
        "phone": "+911234567890",
        "password": "StrongPass123",
    })
    assert response.status_code == 201
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_register_and_me(client):
    headers = auth_header(client)
    response = client.get("/api/v1/auth/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"


def test_inquiry_creation(client):
    response = client.post("/api/v1/inquiries", json={
        "full_name": "Lead User",
        "email": "lead@example.com",
        "phone": "+919999999999",
        "destination": "Ladakh",
        "travel_month": "September",
        "travellers": 2,
        "message": "Please share a suitable itinerary and quotation.",
    })
    assert response.status_code == 201
    assert response.json()["status"] == "NEW"
