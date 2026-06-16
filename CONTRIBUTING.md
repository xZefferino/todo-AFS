# Contributing Guidelines

## Development Setup

### Prerequisites
- Docker & Docker Compose (recommended)
- Go 1.21+, PostgreSQL 15+, Node.js (for local development)
- Git

### Local Development

1. **Backend:**
   ```bash
   cd backend
   go mod tidy
   go run *.go
   ```

2. **Database:**
   ```bash
   psql -U postgres < db/init.sql
   ```

3. **Frontend:**
   ```bash
   cd frontend
   python -m http.server 8000
   ```

## Code Style

- Go: Follow [effective Go](https://golang.org/doc/effective_go)
- JavaScript: Use modern ES6+ syntax
- SQL: Use consistent formatting and naming conventions

## Testing

Currently no automated tests. Recommended additions:
- Unit tests for Go handlers
- Integration tests for API endpoints
- Frontend component tests with Jest

## Pull Requests

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Submit a pull request

## Security Reporting

For security vulnerabilities, please email security@example.com instead of using public issues.
