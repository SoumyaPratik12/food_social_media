# TasteTribe Strict MVP

Structured, utility-driven cooking platform built on the existing no-auth MVP.

## Project Overview

TasteTribe is a minimal, community-focused food platform designed to help users discover, understand, and execute recipes easily, rather than just scroll through food content.

Unlike traditional social media products that prioritize content consumption, this platform emphasizes structured recipes, ingredient-based discovery, and practical cooking tools.

The product is intentionally built as a lean MVP with a utility-first approach, prioritizing clarity, simplicity, and usability.

## Final Feature Set

- Structured recipe schema with strong validation
- Feed and recipe listing with `limit` + `offset` pagination (default 10)
- Recipe filtering by `category`, `occasion`, and `cuisine_type`
- Ingredient-based JSON search (`/search-by-ingredients`)
- Cooking mode view (`/recipes/{id}/cooking-mode`)
- Simple menu builder (`/menu-builder`) by guests, diet, and occasion
- Like recipes (increments `likes_count`)
- View author profile (static)

No authentication. No follow system. No notifications.

## Tech Stack

### Backend

- Python 3.11+
- FastAPI
- SQLAlchemy
- PostgreSQL
- Local image storage (`backend/uploads`)
- Docker + docker-compose

### Frontend

- React (Vite)
- Axios
- Tailwind CSS

## Backend Structure

```text
backend/
  app/
    main.py
    database.py
    mvp_models.py
    mvp_schemas.py
    mvp_routes.py
    seed.py
  uploads/
  Dockerfile
  requirements.txt
  docker-compose.yml
```

## Frontend Structure

```text
frontend/
  src/
    pages/
      Home.jsx
      RecipeDetail.jsx
      Profile.jsx
      Search.jsx
    components/
      Navbar.jsx
      RecipeCard.jsx
    services/
      api.js
    App.jsx
```

## API Endpoints

- `GET /recipes`
- `GET /recipes?category=<category>&occasion=<occasion>&cuisine_type=<cuisine>`
- `GET /feed?limit=10&offset=0`
- `GET /recipes/{id}`
- `GET /recipes/{id}/cooking-mode`
- `GET /search?q=<title>`
- `GET /search-by-ingredients?items=tomato,onion,egg`
- `GET /users/{id}`
- `POST /recipes/{id}/like`
- `POST /recipes` (multipart create + local image upload)
- `POST /menu-builder`

## Data Model (MVP)

### User

- `id`
- `username`
- `bio`
- `created_at`

### Recipe

- `id`
- `user_id`
- `title`
- `description`
- `ingredients` (JSON list of `{ quantity, unit, name }`)
- `steps` (ordered JSON list of `{ order, instruction }`)
- `prep_time` (minutes)
- `cook_time` (minutes)
- `difficulty` (`Easy | Medium | Hard`)
- `serving_size`
- `image_path`
- `category` (`Breakfast | Lunch | Dinner | Dessert`)
- `occasion` (`Birthday | Family Dinner | Festival | Gym Diet`)
- `cuisine_type`
- `likes_count`
- `authenticity_tag` (optional boolean)
- `created_at`

## Seed Data

Startup seeding inserts:

- 3 demo users
- 12 structured demo recipes

Seed runs automatically on backend startup.

## Run Locally

### 1) Start both locally (recommended)

```powershell
./scripts/dev-up.ps1
```

Runs:
- Backend API on `http://localhost:8010`
- Frontend app on `http://localhost:5180`

### 2) Stop local dev servers

```powershell
./scripts/dev-down.ps1
```

## Environment Variables

### backend/.env.example

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tastetribe
CORS_ORIGINS=http://localhost:5180
```

### frontend/.env.example

```env
VITE_API_URL=http://localhost:8010
```

## Live Deployment (Docker)

This repo now includes a production stack that runs:

- Postgres
- FastAPI backend
- Frontend built with Vite and served by Nginx
- Nginx reverse proxy from `/api/*` to backend

### 1) Create production env file

```powershell
Copy-Item .env.production.example .env.production
```

Then update `.env.production` with:

- strong `POSTGRES_PASSWORD`
- your real frontend domain in `CORS_ORIGINS` (for example `https://app.yourdomain.com`)
- `VITE_API_URL=/api` (recommended for single-domain deployment)

### 2) Start production stack

```powershell
./scripts/prod-up.ps1
```

Linux/macOS:

```bash
./scripts/prod-up.sh
```

### 3) Verify

- Frontend: `http://<server-ip-or-domain>/`
- API health: `http://<server-ip-or-domain>/api/health`
- API docs: `http://<server-ip-or-domain>/api/docs`

### 4) Stop production stack

```powershell
./scripts/prod-down.ps1
```

Linux/macOS:

```bash
./scripts/prod-down.sh
```

### Notes for real internet hosting

- Point your domain DNS to this server.
- Put TLS (HTTPS) in front of this stack using your cloud load balancer or reverse proxy.
- Keep `FRONTEND_PORT=80` unless you intentionally expose another host port.
