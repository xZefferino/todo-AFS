# Architecture & Design Overview

## System Architecture

This document provides a detailed overview of the architectural decisions, authentication approach, and database structure for the ToDo AFS Application.

### 1. Architecture Decisions

#### Modular Design Philosophy
The application is built following a **three-tier modular architecture** to ensure:
- **Separation of Concerns**: Each layer has distinct responsibilities
- **Scalability**: Components can be scaled independently
- **Maintainability**: Clear boundaries make code easier to understand and modify
- **Testability**: Each module can be tested in isolation
- **Flexibility**: Components can be replaced or upgraded without affecting others

#### Technology Choices Rationale

**Golang Backend**
- **Performance**: Compiled language with minimal runtime overhead
- **Concurrency**: Built-in goroutines for handling multiple requests efficiently
- **Simplicity**: Clean, readable syntax ideal for backend services
- **Docker-Friendly**: Small binary size, minimal dependencies
- **Production-Ready**: Used by major organizations (Google, Netflix, Uber)

**PostgreSQL Database**
- **Reliability**: ACID compliance ensures data integrity
- **Scalability**: Can handle millions of records efficiently
- **Advanced Features**: JSON, indexing, foreign keys for complex queries
- **Industry Standard**: Widely adopted, excellent documentation
- **Cost-Effective**: Open-source with no licensing fees

**Frontend with Vanilla JavaScript**
- **No Build Process Required**: Runs directly in browser
- **Lightweight**: Minimal dependencies, fast loading
- **Educational Value**: Clear code without framework abstractions
- **Flexibility**: Easy to migrate to React, Vue, Angular later

**Nginx as Reverse Proxy**
- **Performance**: High-throughput, low-memory footprint
- **Reliability**: Battle-tested, used by major companies
- **Simplicity**: Minimal configuration needed
- **SPA Support**: Built-in rewrites for single-page application routing

#### Service Isolation

```
Frontend Service (Port 80)
    ↓ HTTP
    └── Nginx Reverse Proxy
        ├── Serves static files
        ├── Handles routing
        └── Proxies /api requests

Backend Service (Port 8080)
    ├── HTTP Handlers
    ├── Business Logic
    ├── JWT Authentication
    └── Database Abstraction

Database Service (Port 5432)
    ├── Users Table
    ├── Todos Table
    └── Relationships & Constraints
```

**Benefits:**
- Each service runs in its own container
- Failures in one service don't affect others
- Services can be restarted independently
- Easy to monitor and debug individual components

### 2. Authentication Approach

#### JWT (JSON Web Token) Implementation

**Why JWT?**
1. **Stateless**: No server-side session storage needed
2. **Scalable**: Works seamlessly with multiple backend instances
3. **Cross-Domain**: Works across different domains and subdomains
4. **Self-Contained**: Token contains all necessary information
5. **Industry Standard**: Widely adopted and understood

#### Token Structure

```
Header (Algorithm & Type)
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload (User Information & Metadata)
{
  "user_id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "iat": 1705334400,
  "exp": 1705420800
}

Signature (Verification)
HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secret
)
```

#### Authentication Flow

```
1. User Registration/Login
   ├── Validate credentials
   ├── Hash password (in production)
   └── Generate JWT token
        └── Token issued with 24-hour expiration

2. API Request
   ├── Client sends: Authorization: Bearer <token>
   ├── Server verifies signature
   ├── Server checks expiration
   └── Server extracts user ID from token

3. Authorization
   ├── Verify token is valid
   ├── Extract user ID from token
   ├── Verify user owns the resource (for todos)
   └── Execute requested operation
```

#### Security Measures

**Current Implementation:**
- JWT token generation with HS256 algorithm
- 24-hour token expiration
- User ID verification for resource access
- Input validation on all endpoints

**Production Enhancements:**
- Use stronger JWT secret (currently in environment variable)
- Implement refresh tokens for extended sessions
- Add password complexity requirements
- Implement bcrypt password hashing
- Add rate limiting to prevent brute force attacks
- Add HTTPS/TLS for transport security

#### Token Claims

The JWT payload contains:
- `user_id`: Internal user identifier
- `username`: User's display name
- `email`: User's email address
- `iat` (Issued At): Timestamp of token creation
- `exp` (Expires At): Timestamp of token expiration

#### Middleware Chain

```
Incoming Request
    ↓
Check Authorization Header
    ├── Missing → Return 401
    └── Present ↓
Verify Token Signature
    ├── Invalid → Return 401
    └── Valid ↓
Check Token Expiration
    ├── Expired → Return 401
    └── Valid ↓
Extract User ID
    ↓
Add to Request Context
    ↓
Pass to Handler
    ↓
Handler can access user ID via r.Context().Value("userID")
```

### 3. Database Structure

#### Schema Design Principles

**Normalization:**
- First Normal Form: No repeated columns
- Second Normal Form: No partial dependencies
- Third Normal Form: No transitive dependencies

**Integrity Constraints:**
- Primary Keys: Unique identification
- Foreign Keys: Referential integrity
- Unique Constraints: Prevent duplicates
- Check Constraints: Validate data values

#### Users Table Design

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**Design Decisions:**
- `id` as SERIAL: Auto-incrementing for simplicity
- `username` UNIQUE: Prevent duplicate accounts
- `email` UNIQUE: Ensure unique contact points
- `password` stored hashed: Security requirement
- `created_at` automatic: Track account age

**Indexes:**
```sql
CREATE INDEX idx_users_email ON users(email);
```
**Purpose:** Speed up login queries by email

#### Todos Table Design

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
```

**Design Decisions:**
- `user_id` FOREIGN KEY: Ensure todos belong to valid users
- CASCADE DELETE: Remove todos when user is deleted
- `title` NOT NULL: Every todo must have a title
- `description` optional (TEXT): Flexible task details
- `completed` default FALSE: New todos start as incomplete
- Dual timestamps: Track creation and modification

**Indexes:**
```sql
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_created_at ON todos(created_at);
```
**Purpose:**
- `user_id`: Fast queries for "get all user todos"
- `created_at`: Efficient sorting by creation date

#### Relationships & Constraints

**One-to-Many Relationship:**
```
Users (1) ──→ (*) Todos
    ↓
One user can have multiple todos
One todo belongs to exactly one user
```

**Cascade Delete:**
```
DELETE FROM users WHERE id = 5
    ↓
Automatically deletes all todos where user_id = 5
    ↓
Prevents orphaned records
```

**Data Integrity Flow:**
```
New User Registration
    ↓
Check username not in use
    ↓
Check email not in use
    ↓
Insert user record
    ↓
Return user ID

Create Todo
    ↓
Verify user_id exists (via foreign key)
    ↓
Insert todo record
    ↓
Return todo with all fields
```

### 4. API Design

#### RESTful Principles

**Resource-Based URLs:**
```
/api/auth       → Authentication operations
/api/todos      → Todo collections and operations
```

**HTTP Methods:**
- `POST`: Create new resources
- `GET`: Retrieve existing resources
- `PUT`: Update entire resources
- `DELETE`: Remove resources

**Status Codes:**
- `200`: Successful GET/PUT
- `201`: Successful resource creation
- `400`: Client error (invalid input)
- `401`: Authentication required
- `404`: Resource not found
- `500`: Server error

#### Request/Response Format

**Consistent JSON Structure:**
```json
// Success Response
{
  "id": 1,
  "title": "Task title",
  ...
}

// Error Response
{
  "error": "error message"
}
```

**Authentication Header:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### 5. Error Handling Strategy

#### Validation Layers

```
Client-Side Validation (JavaScript)
    ↓ User sends request
Server-Side Input Validation (Golang)
    ├── Check format (email, length)
    ├── Check required fields
    ├── Check constraints (unique, exists)
    └── Return 400 if invalid
Database Constraints (PostgreSQL)
    ├── Foreign key validation
    ├── Unique constraint validation
    └── Type validation
```

#### Error Response Examples

**Invalid Email:**
```json
{
  "error": "invalid request"
}
Status: 400
```

**User Not Found:**
```json
{
  "error": "invalid credentials"
}
Status: 401
```

**Todo Not Found:**
```json
{
  "error": "todo not found"
}
Status: 404
```

### 6. Containerization Strategy

#### Container Definitions

**Database Container:**
- PostgreSQL 15 Alpine (lightweight)
- Pre-loaded schema via init.sql
- Volume for data persistence
- Health checks for readiness

**Backend Container:**
- Multi-stage Docker build
  - Stage 1: Build Go binary (uses full image)
  - Stage 2: Runtime (uses minimal Alpine image)
- Exposes port 8080
- Health checks via `/health` endpoint
- Automatic restart on failure

**Frontend Container:**
- Nginx Alpine (lightweight)
- Static file serving
- API proxy configuration
- SPA routing support

#### Network Configuration

```
Docker Bridge Network (todo-network)
├── database (hostname: database, port 5432)
├── backend (hostname: backend, port 8080)
└── frontend (hostname: frontend, port 80)
```

**Service Discovery:**
Services can reach each other by hostname:
- Backend connects to `database:5432`
- Frontend proxies to `http://backend:8080`
- Client connects to `localhost:80`

### 7. Deployment & Operations

#### Environment Configuration

```bash
# Database credentials
DB_USER=todouser
DB_PASSWORD=todopass
DB_NAME=tododb

# API configuration
API_PORT=8080

# Security
JWT_SECRET=your-secret-key-change-in-production
```

#### Health & Monitoring

**Backend Health Check:**
```bash
GET /health
```
Returns:
```json
{"status": "healthy"}
```

**Database Health Check:**
```bash
pg_isready -U todouser -d tododb
```

**Docker Compose Health:**
```bash
docker-compose ps
```

#### Backup & Recovery

**Database Backup:**
```bash
docker-compose exec database pg_dump -U todouser -d tododb > backup.sql
```

**Database Restore:**
```bash
docker-compose exec database psql -U todouser -d tododb < backup.sql
```

---

## Summary

This architecture demonstrates:

✅ **Clear Separation of Concerns** - Each layer has specific responsibilities
✅ **Security First** - Token-based authentication and authorization
✅ **Data Integrity** - Proper relationships and constraints
✅ **Scalability** - Independent components that can scale separately
✅ **Maintainability** - Clean code structure and documentation
✅ **Containerization** - Production-ready Docker setup
✅ **Best Practices** - Follows industry standards and patterns

The system is designed to be secure, scalable, and maintainable while remaining easy to understand and modify for future requirements.
