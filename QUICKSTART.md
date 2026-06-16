# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Docker & Docker Compose installed
- Terminal/Command Prompt

### Steps

1. **Navigate to project:**
   ```bash
   cd todo-AFS
   ```

2. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Start application:**
   ```bash
   docker-compose up --build
   ```

4. **Wait for services to be ready** (usually 10-15 seconds)

5. **Open browser:**
   ```
   http://localhost
   ```

### Default Test Account

You can register a new account or use test credentials.

### Stop Application

```bash
docker-compose down
```

## 📚 Full Documentation

See [README.md](README.md) for comprehensive documentation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for architecture details.

## 🔧 Common Commands

```bash
# View logs
docker-compose logs -f

# Logs for specific service
docker-compose logs -f backend
docker-compose logs -f database
docker-compose logs -f frontend

# Restart services
docker-compose restart

# Full reset
docker-compose down -v
docker-compose up --build

# Access database
docker-compose exec database psql -U todouser -d tododb

# Health check
curl http://localhost:8080/health
```

## 🆘 Troubleshooting

**Port already in use?**
```bash
# Kill process on port 8080
sudo lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or change ports in docker-compose.yml
```

**Database not connecting?**
```bash
# Check database logs
docker-compose logs database

# Verify connection
docker-compose exec database pg_isready
```

**Frontend can't connect to API?**
```bash
# Check backend is running
curl http://localhost:8080/health

# Check frontend logs
docker-compose logs frontend
```

---

**Happy building! 🎉**
