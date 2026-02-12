# PrimeTrade

This is a Next.js app with JWT-based authentication, role-based access control, and task CRUD APIs. The frontend includes register/login flows, a protected dashboard, and task management UI.

## Tech Stack

- Next.js App Router
- MongoDB + Mongoose
- JWT authentication
- Tailwind CSS

## Quick Start

1) Install dependencies

```bash
npm install
```

2) Create a `.env.local` file

```bash
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=replace_with_strong_secret
JWT_EXPIRES_IN=7d
```

3) Run the dev server

```bash
npm run dev
```

Open http://localhost:3000

## Frontend Routes

- `/` redirects to `/dashboard`
- `/register` sign up
- `/login` sign in
- `/dashboard` protected dashboard (JWT required)

## API Overview

Base path: `/api/v1`

### Auth

#### POST `/api/v1/auth/register`

Create a new user.

Request body:

```json
{
	"name": "Ada Lovelace",
	"email": "ada@example.com",
	"password": "strongpassword",
	"role": "user"
}
```

Response:

```json
{
	"message": "User registered successfully",
	"token": "<jwt>",
	"user": {
		"id": "...",
		"name": "Ada Lovelace",
		"email": "ada@example.com",
		"role": "user"
	}
}
```

#### POST `/api/v1/auth/login`

Request body:

```json
{
	"email": "ada@example.com",
	"password": "strongpassword"
}
```

Response:

```json
{
	"token": "<jwt>",
	"user": {
		"id": "...",
		"name": "Ada Lovelace",
		"email": "ada@example.com",
		"role": "user"
	}
}
```

### Users

#### GET `/api/v1/users/me`

Requires `Authorization: Bearer <jwt>`.

Response:

```json
{
	"user": {
		"id": "...",
		"name": "Ada Lovelace",
		"email": "ada@example.com",
		"role": "user"
	}
}
```

#### GET `/api/v1/users`

Admin only. Requires `Authorization: Bearer <jwt>`.

Response:

```json
{
	"items": [
		{
			"_id": "...",
			"name": "Ada Lovelace",
			"email": "ada@example.com",
			"role": "admin",
			"createdAt": "2026-02-12T12:00:00.000Z"
		}
	]
}
```

### Tasks

All task endpoints require `Authorization: Bearer <jwt>`.

#### GET `/api/v1/tasks`

Query params:

- `status` (optional): `todo`, `in_progress`, `done`
- `page` (optional, default 1)
- `limit` (optional, default 20, max 100)

Response:

```json
{
	"items": [
		{
			"_id": "...",
			"title": "Draft proposal",
			"description": "First pass",
			"status": "todo",
			"owner": "...",
			"createdAt": "...",
			"updatedAt": "..."
		}
	],
	"page": 1,
	"limit": 20
}
```

#### POST `/api/v1/tasks`

Request body:

```json
{
	"title": "Draft proposal",
	"description": "First pass",
	"status": "todo"
}
```

Admin-only optional field:

```json
{
	"ownerId": "<userId>"
}
```

Response:

```json
{
	"task": {
		"_id": "...",
		"title": "Draft proposal",
		"description": "First pass",
		"status": "todo",
		"owner": "..."
	}
}
```

#### GET `/api/v1/tasks/:id`

Response:

```json
{
	"task": {
		"_id": "...",
		"title": "Draft proposal",
		"description": "First pass",
		"status": "todo",
		"owner": "..."
	}
}
```

#### PUT `/api/v1/tasks/:id`

Request body:

```json
{
	"title": "Updated title",
	"description": "Updated description",
	"status": "in_progress"
}
```

Response:

```json
{
	"task": {
		"_id": "...",
		"title": "Updated title",
		"description": "Updated description",
		"status": "in_progress",
		"owner": "..."
	}
}
```

#### DELETE `/api/v1/tasks/:id`

Response:

```json
{
	"message": "Task deleted"
}
```

## Authentication

- JWT is issued on login/register.
- Frontend stores the token in `sessionStorage` and sends it as `Authorization: Bearer <jwt>`.

## Validation Rules

- Name: 2-80 chars
- Email: valid email format
- Password: 8-64 chars
- Task title: 2-120 chars
- Status: `todo`, `in_progress`, `done`

## Error Handling

Errors return JSON with a `message` field and appropriate HTTP status codes (`400`, `401`, `403`, `404`, `500`).

## Project Structure

```
src/
	app/
		api/v1/           # API routes (auth, users, tasks)
		dashboard/        # Protected UI
		login/            # Auth UI
		register/         # Auth UI
	components/         # UI components
	lib/                # Frontend auth + API utilities
	models/             # Mongoose schemas
	utils/              # Server-side helpers (auth, db, validation)
```
