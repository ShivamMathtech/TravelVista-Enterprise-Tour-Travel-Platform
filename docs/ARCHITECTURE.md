# Architecture

TravelVista is implemented as a modular monolith. Identity, catalogue, booking, reviews, leads and administration remain separated at the router/service level while sharing one transactional database.

## Request flow
1. React calls `/api/v1/*`.
2. FastAPI validates requests with Pydantic.
3. JWT dependencies authenticate users and enforce ADMIN/CUSTOMER roles.
4. SQLAlchemy executes transactional operations.
5. The admin console consumes protected operations and analytics endpoints.

## Scale-up path
- Redis for cache, idempotency and rate limiting
- Queue/event bus for notifications and payment webhooks
- Object storage and CDN for media
- OpenSearch for a large catalogue
- Read replicas and connection pooling
- Service extraction only after operational boundaries are proven

For high-security deployments, replace local-storage access tokens with short-lived in-memory tokens and rotating refresh tokens in secure HTTP-only cookies.
