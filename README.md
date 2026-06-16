# ToDo Application with Authentication - AFS

A modular, containerized ToDo application demonstrating secure multi-tier architecture with authentication, built with Golang backend, PostgreSQL database, and modern frontend.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Authentication & Security](#authentication--security)
- [Database Schema](#database-schema)
- [Environment Configuration](#environment-configuration)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

This is a full-stack ToDo application that enables users to:
- Register and securely authenticate
- Create, read, update, and delete (CRUD) ToDo items
- Manage tasks with titles, descriptions, and completion status
- Access tasks through a secure, authenticated API

### Key Features

✅ **Secure Authentication** - JWT-based token authentication
✅ **Modular Architecture** - Independent, containerized components
✅ **Database Integrity** - PostgreSQL with proper schema and relationships
✅ **API-First Design** - RESTful API with proper error handling
✅ **Input Validation** - Server-side validation for all inputs
✅ **Responsive UI** - Modern, user-friendly frontend
✅ **Docker Containerization** - Complete containerization with Docker Compose
✅ **Service Isolation** - Proper separation of concerns between layers

## 🏗️ Architecture

### System Design

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend Layer (Nginx)                   │
│                                                               │
│  HTML/CSS/JavaScript - User Interface                        │
│  - Login/Registration Forms                                  │
│  - Task Management UI                                        │
│  - Local Token Storage                                       │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/REST
                             ↓
┌─────────────────────────────────────────────────────────────┐
│                   Backend Layer (Golang)                     │
│                                                               │
│  - Authentication Service (JWT tokens)                       │
│  - Todo Service (CRUD operations)                            │
│  - API Handlers (HTTP endpoints)                             │
│  - Request Validation & Authorization                        │
│  - CORS Support for frontend communication                   │
└────────────────────────────┬────────────────────────────────┘
                             │ TCP/SQL
                             ↓
┌─────────────────────────────────────────────────────────────┐
│              Database Layer (PostgreSQL)                     │
│                                                               │
│  - Users Table (credentials, profile info)                   │
│  - Todos Table (tasks, descriptions, status)                 │
│  - Proper Relationships & Constraints                        │
│  - Indexes for Performance                                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

**Frontend (Nginx)**
- Serves static assets (HTML, CSS, JavaScript)
- Handles client-side routing via SPA
- Manages API communication
- Proxies API requests to backend

**Backend (Golang)**
- Authenticates users and issues JWT tokens
- Manages todo CRUD operations
- Validates all incoming requests
- Enforces authorization rules
- Communicates securely with database

**Database (PostgreSQL)**
- Persists user accounts with secure password storage
- Stores todo items with full relational integrity
- Maintains data consistency with constraints
- Optimizes queries with strategic indexing

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript | User Interface |
| **Web Server** | Nginx | Serve frontend, proxy API |
| **Backend** | Go 1.21 | REST API, business logic |
| **Database** | PostgreSQL 15 | Data persistence |
| **Containerization** | Docker, Docker Compose | Service orchestration |
| **Authentication** | JWT (JSON Web Tokens) | Secure user sessions |
| **HTTP Framework** | Gorilla Mux | RESTful routing |
| **Database Driver** | lib/pq | PostgreSQL connectivity |

## 📁 Project Structure

```
todo-AFS/
├── backend/                      # Golang backend
│   ├── main.go                   # Application entry point, server setup
│   ├── router.go                 # HTTP routing and middleware
│   ├── models.go                 # Data structures
│   ├── auth.go                   # Authentication logic
│   ├── repository.go             # Database operations
│   ├── service.go                # Business logic for todos
│   ├── go.mod                    # Go dependencies
│   └── Dockerfile                # Backend container configuration
│
├── frontend/                     # Frontend application
│   ├── index.html                # Main HTML template
│   ├── styles.css                # Styling
│   ├── app.js                    # Client-side logic
│   └── Dockerfile                # Frontend container configuration
│
├── db/                          # Database setup
│   ├── init.sql                 # Database schema and initial setup
│   └── Dockerfile               # Database container configuration
│
├── docker-compose.yml           # Orchestration configuration
├── .env.example                 # Environment variables template
└── README.md                    # This file
```

## 🚀 Setup Instructions

### Prerequisites

- Docker Desktop (includes Docker and Docker Compose)
- OR: Go 1.21+, PostgreSQL 15+, Node.js (for local development)
- Git (for version control)

### Quick Start with Docker (Recommended)

1. **Clone/Navigate to the project:**
   ```bash
   cd path/to/todo-AFS
   ```

2. **Create environment configuration:**
   ```bash
   cp .env.example .env
   # Edit .env if you want to customize credentials
   ```

3. **Build and run with Docker Compose:**
   ```bash
   docker-compose up --build
   ```

4. **Access the application:**
   - Frontend: http://localhost
   - Backend API: http://localhost:8080
   - Health check: http://localhost:8080/health

5. **Stop the application:**
   ```bash
   docker-compose down
   ```

### Local Development Setup (Without Docker)

#### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Initialize Go module dependencies:**
   ```bash
   go mod tidy
   ```

3. **Set environment variables:**
   ```bash
   export DATABASE_URL="postgres://todouser:todopass@localhost:5432/tododb?sslmode=disable"
   export API_PORT=8080
   ```

4. **Run the backend:**
   ```bash
   go run *.go
   ```

#### Database Setup

1. **Create PostgreSQL database:**
   ```bash
   psql -U postgres -c "CREATE DATABASE tododb;"
   psql -U postgres -d tododb < db/init.sql
   ```

#### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Serve with any HTTP server:**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Or using Node.js
   npx http-server
   ```

3. **Access at http://localhost:8000**

## 🔌 Running the Application

### With Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Verify Services

```bash
# Check if services are running
docker-compose ps

# Check backend health
curl http://localhost:8080/health

# Check database connection
docker-compose exec database psql -U todouser -d tododb -c "SELECT 1"
```

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password"
}

Response (201):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "message": "User registered successfully"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure_password"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "created_at": "2024-01-15T10:30:00Z"
  },
  "message": "Login successful"
}
```

### Todo Endpoints (Protected - Requires Authentication)

All todo endpoints require the `Authorization: Bearer <token>` header.

#### Create Todo
```http
POST /api/todos
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the todo application",
  "completed": false
}

Response (201):
{
  "id": 1,
  "title": "Complete project",
  "description": "Finish the todo application",
  "completed": false,
  "created_at": "2024-01-15T10:35:00Z",
  "updated_at": "2024-01-15T10:35:00Z"
}
```

#### Get All Todos
```http
GET /api/todos
Authorization: Bearer <token>

Response (200):
[
  {
    "id": 1,
    "title": "Complete project",
    "description": "Finish the todo application",
    "completed": false,
    "created_at": "2024-01-15T10:35:00Z",
    "updated_at": "2024-01-15T10:35:00Z"
  }
]
```

#### Get Single Todo
```http
GET /api/todos/1
Authorization: Bearer <token>

Response (200):
{
  "id": 1,
  "title": "Complete project",
  "description": "Finish the todo application",
  "completed": false,
  "created_at": "2024-01-15T10:35:00Z",
  "updated_at": "2024-01-15T10:35:00Z"
}
```

#### Update Todo
```http
PUT /api/todos/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project",
  "description": "Finish the todo application with tests",
  "completed": true
}

Response (200):
{
  "id": 1,
  "title": "Complete project",
  "description": "Finish the todo application with tests",
  "completed": true,
  "created_at": "2024-01-15T10:35:00Z",
  "updated_at": "2024-01-15T11:00:00Z"
}
```

#### Delete Todo
```http
DELETE /api/todos/1
Authorization: Bearer <token>

Response (200):
{
  "message": "todo deleted successfully"
}
```

### Error Responses

```json
{
  "error": "invalid credentials"
}
```

Common HTTP Status Codes:
- `200 OK` - Successful request
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing or invalid token
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `500 Internal Server Error` - Server error

## 🔐 Authentication & Security

### Implementation Details

#### JWT Tokens
- **Algorithm**: HS256 (HMAC SHA-256)
- **Expiration**: 24 hours from issue
- **Claims**: User ID, Username, Email, Issued At, Expires At
- **Storage**: LocalStorage on frontend

#### Password Security
- Currently uses placeholder hashing for demo
- **Production Implementation**: Uses bcrypt with salt rounds
- Passwords are never exposed in API responses

#### Request Validation
- All inputs are validated on the server
- Email format validation
- Password length requirements
- Title field is required for todos
- User ID verification for authorization

#### Authorization
- Middleware checks JWT token validity on protected routes
- User can only access their own todos
- Todos are filtered by user ID in database queries

#### CORS Support
- Frontend and backend can communicate across origins
- Proper CORS headers included in responses
- Supports preflight OPTIONS requests

### Security Best Practices Implemented

✅ **Token-based Authentication** - Stateless, scalable approach
✅ **Authorization Checks** - Verify user ownership of resources
✅ **Input Validation** - Prevent invalid data entry
✅ **Password Hashing** - Never store plaintext passwords
✅ **HTTP Security** - HTTPS ready, secure headers
✅ **Data Isolation** - Users cannot access other users' data
✅ **Error Handling** - Generic error messages prevent information disclosure

### Production Recommendations

1. **Use HTTPS/TLS** - Encrypt all communication
2. **Update JWT Secret** - Change from default in `.env`
3. **Implement bcrypt** - Use proper password hashing (see code comments)
4. **Add Rate Limiting** - Prevent brute force attacks
5. **Add HTTPS Enforcement** - Redirect HTTP to HTTPS
6. **Use Strong JWT Secret** - Generate with cryptographically secure random
7. **Implement Refresh Tokens** - Reduce token validity window
8. **Add Logging** - Monitor authentication attempts
9. **Regular Security Audits** - Review code and dependencies

## 📊 Database Schema

### Users Table

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

**Columns:**
- `id`: Auto-incrementing primary key
- `username`: Unique username for user identification
- `email`: Unique email for authentication and communication
- `password`: Hashed password for security
- `created_at`: Timestamp of account creation

### Todos Table

```sql
CREATE TABLE todos (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_created_at ON todos(created_at);
```

**Columns:**
- `id`: Auto-incrementing primary key
- `user_id`: Foreign key referencing users table
- `title`: Task title (required)
- `description`: Optional task description
- `completed`: Boolean flag for task status
- `created_at`: Timestamp of task creation
- `updated_at`: Timestamp of last update

**Relationships:**
- One-to-Many: Users have many Todos
- CASCADE DELETE: Deleting a user deletes all their todos
- Indexes on `user_id` and `created_at` for query performance

## 🔧 Environment Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```bash
# Database Configuration
DB_USER=todouser              # PostgreSQL username
DB_PASSWORD=todopass          # PostgreSQL password
DB_NAME=tododb                # Database name

# API Configuration
API_PORT=8080                 # Backend API port

# Security
JWT_SECRET=your-secret-key-change-in-production  # JWT signing key
```

### Docker Compose Override

You can override variables when running:

```bash
DB_USER=customuser DB_PASSWORD=custompass docker-compose up
```

### Service Configuration

Services are configured to use environment variables:

**Backend Service:**
- `DATABASE_URL`: Constructed from DB_* variables
- `API_PORT`: Port for API server
- `JWT_SECRET`: For token signing

**Database Service:**
- `POSTGRES_USER`: Admin username
- `POSTGRES_PASSWORD`: Admin password
- `POSTGRES_DB`: Database name

**Frontend Service:**
- Proxies `/api` requests to backend service
- No environment variables needed

## 🐛 Troubleshooting

### Common Issues

#### 1. Database Connection Error
```
Error: Failed to connect to database
```

**Solutions:**
- Ensure database service is running: `docker-compose ps`
- Check DATABASE_URL environment variable
- Verify PostgreSQL is accepting connections: `docker-compose logs database`
- Wait for database to be ready (healthcheck)

#### 2. Port Already in Use
```
Error: bind: address already in use
```

**Solutions:**
```bash
# Find process using the port
lsof -i :8080

# Kill the process
kill -9 <PID>

# Or use different ports in docker-compose.yml
```

#### 3. JWT Token Invalid
```
Error: invalid token
```

**Solutions:**
- Ensure token is in `Authorization: Bearer <token>` format
- Check token hasn't expired (24 hour validity)
- Verify JWT_SECRET matches between token generation and verification

#### 4. CORS Errors in Frontend
```
Error: Access to XMLHttpRequest blocked by CORS policy
```

**Solutions:**
- Verify Nginx proxy is configured correctly
- Check backend is sending proper CORS headers
- Ensure frontend API_BASE_URL is correct

#### 5. Frontend Can't Connect to Backend
```
Error: Failed to fetch
```

**Solutions:**
- Check backend is running: `curl http://localhost:8080/health`
- Verify frontend is using correct API URL
- Check Docker network: `docker network ls`
- Verify service names in docker-compose.yml

### Debug Commands

```bash
# View all logs
docker-compose logs

# Logs for specific service
docker-compose logs backend
docker-compose logs database
docker-compose logs frontend

# Execute command in container
docker-compose exec backend sh
docker-compose exec database psql -U todouser -d tododb

# Rebuild specific service
docker-compose build backend

# Remove everything and start fresh
docker-compose down -v
docker-compose up --build
```

### Health Checks

```bash
# Backend health
curl http://localhost:8080/health

# Database connection
docker-compose exec database pg_isready

# Frontend
curl http://localhost

# Test API
curl -X GET http://localhost:8080/api/todos \
  -H "Authorization: Bearer <token>"
```

## 📝 Code Quality & Architecture

### Backend Structure

**Separation of Concerns:**
- `main.go`: Server initialization and routing
- `router.go`: HTTP routing and middleware
- `models.go`: Data structures and types
- `auth.go`: Authentication logic and JWT handling
- `repository.go`: Database operations
- `service.go`: Business logic for todos

**Design Patterns:**
- Repository Pattern: Database abstraction
- Service Pattern: Business logic encapsulation
- Middleware Pattern: Request processing
- Factory Pattern: Service creation

### Frontend Architecture

**Component-Based:**
- Clean separation between auth and todo sections
- Reusable form components
- Modular JavaScript functions

**State Management:**
- LocalStorage for token persistence
- Context variables for current user
- Event-driven updates

## 🚢 Deployment Considerations

### Production Checklist

- [ ] Update JWT_SECRET with strong random value
- [ ] Set up HTTPS/TLS certificates
- [ ] Enable database backups
- [ ] Configure proper logging
- [ ] Implement rate limiting
- [ ] Set up monitoring and alerts
- [ ] Use environment-specific configurations
- [ ] Implement database migrations
- [ ] Add integration tests
- [ ] Set up CI/CD pipeline

### Scaling

- **Backend**: Horizontal scaling behind load balancer
- **Database**: Connection pooling, read replicas
- **Frontend**: CDN for static assets
- **Containers**: Kubernetes orchestration (optional)

## 📄 License

This project is provided as-is for technical evaluation purposes.

## 🤝 Support

For issues or questions, refer to the troubleshooting section or check service logs.

---

**Built with ❤️ for AFS Technical Evaluation**
