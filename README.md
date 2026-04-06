# Finarch: Full-Stack Finance Dashboard

A comprehensive, full-stack financial dashboard designed to record, categorize, and analyze financial transactions. Built with a focus on clean engineering practices, this application features a decoupled architecture, stateless authentication, and deeply integrated Role-Based Access Control (RBAC). The project is geared towards clear separation of concerns, scalability, and an intuitive user experience.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Frontend:** React, Tailwind CSS, Vite
- **Authentication:** JWT (JSON Web Tokens)
- **Data Storage:** SQLite / In-Memory (for simplified initial setup)

## Architecture Overview

The backend employs a strictly layered design pattern, ensuring that different responsibilities of the application remain isolated and easily testable:

- **Routes:** Map incoming HTTP requests to their respective controllers. Handles route-level middleware such as JWT validation and role guards.
- **Controllers:** Manage HTTP intent. They extract payload and parameters, delegate execution to the Service layer, and format the HTTP response.
- **Services:** Contain the core business logic. This layer ensures that the application enforces business rules (such as pagination semantics or soft-delete filtering) independently of the HTTP context.
- **Models / Data Access:** The abstraction layer over persistence, exposing uniform data operations without leaking storage engine specifics to the rest of the app.

This separation of concerns makes it easy to refactor logic, swap databases, or expose new interfaces (like WebSockets or GraphQL) in the future without modifying the underlying business rules.

## Authentication & RBAC

The system employs a token-based authentication mechanism using JWTs to maintain a stateless backend.

- **Authentication Flow:** Users authenticate via their email, retrieving a signed JWT upon success. This token is passed back via the `Authorization: Bearer <token>` header for all subsequent protected requests.
- **Role-Based Access Control (RBAC):** Privileges are classified under three tiers—`viewer`, `analyst`, and `admin`. Specialized middleware blocks requests if the decoded token does not possess the required clearance map, failing safely with a `403 Forbidden`.
  - `viewer`: Can read transactions.
  - `analyst`: Can view transactions and high-level analytical summaries.
  - `admin`: Full administrative access to add, edit, and soft-delete transactions.

## Features

**Backend:**
- Token-based stateless authentication.
- Strict middleware-driven RBAC layer.
- Transaction resource CRUD with support for filtering, pagination, and soft deletion.
- Dashboard analytics aggregation (calculating total income, expenses, and net balance).
- Centralized error handling and standardized JSON response structures.

**Frontend:**
- Clean, minimal, and product-focused user interface.
- Standardized currency formatter (INR `₹` via `Intl.NumberFormat`).
- Graceful API states (Skeleton loaders, specific empty states, and cohesive error messaging).
- Dynamic navigation rendering specific tools based on the user's role payload.

## API Overview

Below are the core RESTful endpoints provided by the backend.

### Auth
- `POST /auth/login` – Authenticates user using email and returns a signed JWT alongside standard role details.

### Transactions
- `GET /transactions` – Fetches a paginated list of transactions. Supports optional `?type=income|expense` querying.
- `POST /transactions` – Creates a new transaction. (Admin only)
- `PUT /transactions/:id` – Updates transactional data. (Admin only)
- `DELETE /transactions/:id` – Performs a soft delete on a specific transaction. (Admin only)

### Dashboard
- `GET /dashboard/summary` – Aggregates live analytical data, returning total metrics like cashflow and balances. (Analyst / Admin only)

## Data Model

### User
Tracks the application's authenticated actors.
- `id`: Unique identifier.
- `email`: Authenticating string.
- `role`: Enum (`viewer`, `analyst`, `admin`).

### Transaction
Financial data entry representation.
- `id`: Unique identifier.
- `amount`: Float defining monetary value.
- `type`: Enum (`income`, `expense`).
- `category`: String detailing classification (e.g. "Salary", "Rent").
- `date`: Standard timestamp indicating transaction date.
- `notes`: Optional textual metadata.
- `isDeleted`: Boolean explicitly managing soft-delete state rather than aggressive row removal.

## Design Decisions

- **Services Layer over Fat Controllers:** Enforces code reuse. Testing a service directly verifies business requirements without requiring a mock Express server.
- **Soft Deletion:** Financial data represents an immutable ledger conceptually. Setting `isDeleted=true` preserves historical integrity and auditability.
- **JWT over Session:** Decouples the API from memory constraints or sticky-sessions, ensuring linear scaling possibilities if multiple backend instances are deployed.
- **Simple Storage:** An in-memory/SQLite adapter was chosen to minimize the onboarding friction. The layered persistence model allows effortless swapping to PostgreSQL or MongoDB later.

## Assumptions & Tradeoffs

- **Simplified Auth:** The login system currently bypasses password or cryptography checks to prioritize API structure and UX demonstration over extensive security.
- **Limited Caching:** Dashboard queries calculate state directly from the main datastore. In a complex application, this would require Redis cache invalidation strategies.
- **Token Management:** The implementation lacks refresh tokens. JWT expiration acts as an impassable ceiling for the session.

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm or yarn

### 1. Backend
```bash
cd backend
npm install
# Environment variables can be configured using a .env file (PORT, JWT_SECRET)
npm run start
```
The backend initializes the local port (default `5000`).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
The frontend uses Vite and proxies API calls to the initialized backend instance. Access the GUI at `http://localhost:5173`.

## Testing & Verification

Functionality has been structurally verified handling error states efficiently:

- **RBAC Defenses:** Verifying an unauthorized `viewer` attempting `POST /transactions` reliably yields an HTTP 403.
- **Validation:** Missing parameters within endpoints are stopped dynamically before touching controllers, yielding safe HTTP 400 structures.
- **Manual End-to-End checks:** Verified against Postman and standard local browser conditions covering component unmounts and JWT timeouts.

## Future Improvements

- **Production Security:** Hardening API endpoints with `helmet`, injecting proper bcrypt hashing for passwords, and transitioning to a robust database (PostgreSQL).
- **Refresh Token Strategy:** Implementing an independent storage structure for long-living refresh tokens.
- **Enhanced Analytics:** Visual representation through D3 or Recharts breaking down metrics per historical quarter.
