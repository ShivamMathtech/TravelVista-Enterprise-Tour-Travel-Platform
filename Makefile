.PHONY: install seed backend frontend test build clean

install:
	python -m venv backend/.venv
	backend/.venv/bin/pip install -r backend/requirements.txt
	cd frontend && npm install

seed:
	cd backend && .venv/bin/python -m app.seed

backend:
	cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm run dev

test:
	cd backend && .venv/bin/python -m pytest tests -q

build:
	cd frontend && npm run build

clean:
	rm -rf frontend/dist frontend/node_modules backend/.pytest_cache
	find . -type d -name __pycache__ -prune -exec rm -rf {} +
	find . -name "*.db" -delete
