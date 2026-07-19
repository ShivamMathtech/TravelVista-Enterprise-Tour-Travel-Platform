# Validation record

The source archive was checked with:

```bash
python -m compileall backend/app backend/tests
pytest backend/tests -q
npm run build
```

Validated application flows:

- Customer authentication with JWT
- Published tour search and tour detail retrieval
- Paid demo booking creation and customer booking history
- Admin authentication and role authorization
- Admin KPI dashboard and booking list
- Public inquiry creation and admin pipeline update
- React/TypeScript production build

Result at packaging time:

- Backend automated tests: **3 passed**
- FastAPI customer/admin integration smoke flow: **passed**
- React TypeScript/Vite production build: **passed**

Docker Compose syntax should be checked on the target machine with
`docker compose config`; Docker was not available in the packaging environment.
