# Virtual Queue Management System

A full-stack real-time virtual queue system built with **Spring Boot** (Java 17) and **React.js**.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Backend    | Spring Boot 3.2, Spring Security, JPA |
| Auth       | JWT (jjwt 0.11.5)                   |
| Real-time  | WebSocket (STOMP over SockJS)       |
| Database   | MySQL 8                             |
| Frontend   | React 18, React Router 6, Axios     |
| API Docs   | Swagger / SpringDoc OpenAPI 2       |
| Deploy     | Docker + Docker Compose             |

---

## Project Structure

```
VirtualQueueSystem/
├── backend/                  # Spring Boot application
│   └── src/main/java/com/virtualqueue/
│       ├── entity/           # JPA entities (User, Queue, Token)
│       ├── repository/       # Spring Data JPA repos
│       ├── service/          # Service interfaces + implementations
│       ├── controller/       # REST controllers
│       ├── dto/              # Request/Response DTOs
│       ├── security/         # JWT + Spring Security
│       ├── websocket/        # STOMP WebSocket controller
│       ├── config/           # Security, WebSocket, Swagger config
│       └── exception/        # Global exception handling
├── frontend/                 # React application
│   └── src/
│       ├── api/              # Axios instance + API calls
│       ├── context/          # AuthContext (React Context)
│       ├── hooks/            # useWebSocket hook
│       ├── components/       # Navbar, QueueCard, TokenCard, ProtectedRoute
│       └── pages/
│           ├── Login.js / Register.js
│           ├── customer/     # QueueList, TokenStatus, UserDashboard
│           └── admin/        # AdminDashboard
└── docker-compose.yml
```

---

## API Endpoints

### Auth
| Method | Endpoint              | Description        | Auth |
|--------|-----------------------|--------------------|------|
| POST   | /api/auth/register    | Register user      | No   |
| POST   | /api/auth/login       | Login, get JWT     | No   |

### Queue
| Method | Endpoint                    | Description           | Auth  |
|--------|-----------------------------|-----------------------|-------|
| POST   | /api/queue/create           | Create queue          | ADMIN |
| GET    | /api/queue/all              | List all queues       | Any   |
| GET    | /api/queue/{id}             | Get queue by ID       | Any   |
| PUT    | /api/queue/{id}/status      | Update queue status   | ADMIN |
| DELETE | /api/queue/{id}             | Delete queue          | ADMIN |

### Token
| Method | Endpoint                    | Description           | Auth  |
|--------|-----------------------------|-----------------------|-------|
| POST   | /api/token/join             | Join queue            | Any   |
| GET    | /api/token/status/{tokenId} | Get token status      | Any   |
| GET    | /api/token/user/{userId}    | Get user's tokens     | Any   |
| GET    | /api/token/queue/{queueId}  | Get queue tokens      | Any   |
| POST   | /api/token/next             | Call next token       | ADMIN |
| DELETE | /api/token/cancel/{id}      | Cancel token          | Any   |

### WebSocket Topics
| Topic                    | Description                        |
|--------------------------|------------------------------------|
| /topic/queue/{queueId}   | Queue-wide updates (position, count)|
| /topic/token/{tokenId}   | Personal turn notification          |

---

## Quick Start (Local)

### Prerequisites
- Java 17+, Maven 3.9+
- Node.js 18+, npm
- MySQL 8 running on port 3306

### 1. Database
```sql
CREATE DATABASE virtual_queue_db;
```

### 2. Backend
```bash
cd backend
# Edit src/main/resources/application.properties with your DB credentials
mvn spring-boot:run
# Runs on http://localhost:8080
# Swagger UI: http://localhost:8080/swagger-ui.html
```

### 3. Frontend
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

---

## Docker (Full Stack)

```bash
# From project root
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080
- Swagger: http://localhost:8080/swagger-ui.html

---

## Default Roles

Register with role `ADMIN` to access the admin dashboard.  
Register with role `CUSTOMER` (default) to join queues.

---

## Real-Time Flow

1. Customer joins queue → receives token number
2. Admin clicks "Call Next" → backend marks token as CALLED
3. WebSocket broadcasts to `/topic/queue/{id}` → all customers see updated positions
4. Personal notification sent to `/topic/token/{tokenId}` → customer sees "Your turn!" toast
