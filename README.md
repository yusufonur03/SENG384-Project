# Person Management System

A full-stack web application built with React, Node.js (Express), PostgreSQL, and Docker Compose.

## Tech Stack

- **Frontend:** React + Vite + React Router
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **Infrastructure:** Docker + Docker Compose

## Setup & Run

### Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop) installed and running

### Steps

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd SENG384-Project
   ```

2. Copy the environment file:
   ```bash
   cp .env.example .env
   ```

3. Start all services with a single command:
   ```bash
   docker compose up --build
   ```

4. Open your browser:
   - **Frontend:** http://localhost:3000
   - **Backend API:** http://localhost:5000

To stop all services:
```bash
docker compose down
```

To stop and remove all data (database volumes):
```bash
docker compose down -v
```

## Project Structure

```
project-root/
  docker-compose.yml       # Orchestrates all services
  .env.example             # Environment variable template
  backend/
    Dockerfile
    package.json
    src/
      index.js             # Express app entry point
      db.js                # PostgreSQL connection pool
      routes/
        people.js          # CRUD route handlers
  frontend/
    Dockerfile
    vite.config.js
    index.html
    package.json
    src/
      main.jsx             # React entry point
      App.jsx              # Router + Navbar
      App.css              # Global styles
      pages/
        RegistrationForm.jsx
        PeopleList.jsx
  db/
    init.sql               # Database initialization script
```

## API Endpoints

Base path: `/api`

| Method | Endpoint         | Description       | Success Code |
|--------|-----------------|-------------------|--------------|
| GET    | /api/people      | Get all people    | 200          |
| GET    | /api/people/:id  | Get single person | 200          |
| POST   | /api/people      | Create new person | 201          |
| PUT    | /api/people/:id  | Update person     | 200          |
| DELETE | /api/people/:id  | Delete person     | 200          |

### HTTP Status Codes

| Code | Meaning             |
|------|---------------------|
| 200  | Success             |
| 201  | Created             |
| 400  | Validation error    |
| 404  | Not found           |
| 409  | Email conflict      |
| 500  | Server error        |

### Example Error Response

```json
{ "error": "EMAIL_ALREADY_EXISTS" }
```

## Environment Variables

| Variable    | Description           | Default    |
|-------------|-----------------------|------------|
| DB_HOST     | PostgreSQL host       | db         |
| DB_PORT     | PostgreSQL port       | 5432       |
| DB_USER     | PostgreSQL user       | postgres   |
| DB_PASSWORD | PostgreSQL password   | postgres   |
| DB_NAME     | Database name         | peopledb   |

## Features

- **Register Page (`/`):** Form with client-side validation (required fields, email format)
- **People List (`/people`):** Table with all registered people, Edit (modal) and Delete (with confirmation dialog) functionality
- Full CRUD operations across React → Express → PostgreSQL
- Proper HTTP status codes and error messages
- Unique email constraint enforced at both backend and database level
- Database auto-initialized via `db/init.sql` on first container start

## Screenshots

### Registration Form (`/`)

The registration form collects Full Name and Email with real-time client-side validation.

![Registration Form](screenshots/register.png)

### Form Validation

Validation errors are displayed inline when required fields are missing or the email format is invalid.

![Form Validation](screenshots/email.png)

### People Directory (`/people`)

The people list shows all registered contacts in a table with stats (total people, unique domains, last registered).

![People Directory](screenshots/personlist.png)

### Full Dashboard View

Full application view including the navigation bar with active route highlighting.

![Dashboard](screenshots/dashboard.png)

### Edit Contact

Clicking Edit opens a modal pre-filled with the contact's current data. Changes are saved via a PUT request to the API.

![Edit Contact](screenshots/edit.png)

### Delete Confirmation

Clicking Delete triggers a confirmation dialog before permanently removing the contact.

![Delete Confirmation](screenshots/delete.png)
