# Intelligent Academic System - Backend

Welcome to the backend system for the **Intelligent Academic System**, a modern, state-of-the-art academic management platform built for universities and educational institutions.

The backend is developed with high-performance, modular, and asynchronous Python patterns to support identity management, role-based access control (RBAC), academic program definitions, student enrollment lifecycle, and faculty assignments.

---

## 🚀 Tech Stack

* **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Asynchronous Python Web Framework)
* **ORM**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) (Using modern type-annotated `Mapped` structures)
* **Migrations**: [Alembic](https://alembic.sqlalchemy.org/)
* **Database**: [PostgreSQL](https://www.postgresql.org/) (Leverages UUIDs for primary keys)
* **Environment Management**: [uv](https://github.com/astral-sh/uv) (Fast Python package installer and resolver)

---

## 📁 Directory Structure

```text
backend/
├── alembic/                # Alembic database migration environment
├── src/
│   ├── controller/         # Application request/response route controllers
│   ├── routes/             # FastAPI routers and route handlers
│   ├── schemas/            # Pydantic serialization/deserialization schemas
│   ├── services/           # Core business logic handlers
│   ├── models/             # SQLAlchemy ORM Database Models
│   │   ├── __init__.py     # Exposes all models to Alembic and App runtime
│   │   ├── user_and_auth/  # Users, Roles, Permissions, Tokens, Login Audit Logs
│   │   ├── academic/       # Departments, Programs, Courses, Curriculum, Semesters
│   │   ├── student/        # Students, Guardians, Enrollments, Uploaded Documents
│   │   └── faculty/        # Teachers, Assigned Teaching Subjects, Attendance
│   ├── database.py         # SQLAlchemy Base and Engine initialization
│   └── router.py           # Application main router config
├── main.py                 # FastAPI Application entry point
├── pyproject.toml          # Project dependencies (via uv)
└── DATABASE.md             # Detailed Database Schema & Relationship Diagrams
```

---

## 🗄️ Database Architecture

The backend database maps four core modules to a relational structure with native PostgreSQL UUID mapping. 

Detailed descriptions, fields, and visual entity-relationship (ER) diagrams are documented in **[DATABASE.md](DATABASE.md)**.

### Core Modules:
1. **User & Auth Module**: Handles passwords, session security, multi-role configurations, and granular route authorizations.
2. **Academic Module**: Defines university entities including departments, degrees (e.g., B.Tech, BCA, MBA), curriculum courses, semesters, batches, and sections.
3. **Student Module**: Manages student demographic data, parent/guardian profiles, enrollment history, and document storage paths.
4. **Faculty Module**: Tracks teacher designations, class teaching assignments, and check-in/out attendance metrics.

---

## 🛠️ Getting Started

### Prerequisites
- Python 3.12+ installed
- PostgreSQL database running
- [uv](https://github.com/astral-sh/uv) installed

### Installation & Run

1. Clone the project and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create a `.env` file from the example:
   ```bash
   cp example.env .env
   ```
   *Make sure to configure your `DATABASE_URL` in `.env`.*

3. Install dependencies:
   ```bash
   uv sync
   ```

4. Run database migrations (or create a new revision):
   ```bash
   # Run existing migrations
   .venv/bin/alembic upgrade head
   ```

5. Start the FastAPI development server:
   ```bash
   .venv/bin/fastapi dev main.py
   ```
   *Access the interactive API docs at `http://127.0.0.1:8000/docs`.*
