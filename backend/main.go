package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"time"

	_ "github.com/lib/pq"
)

func main() {
	// Initialize database
	db, err := initDB()
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Initialize repositories
	userRepo := NewUserRepository(db)
	todoRepo := NewTodoRepository(db)

	// Initialize services
	authService := NewAuthService(userRepo)
	todoService := NewTodoService(todoRepo)

	// Setup routes
	router := setupRoutes(authService, todoService)

	// Start server
	port := os.Getenv("API_PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s", port)
	if err := http.ListenAndServe(":"+port, router); err != nil {
		log.Fatalf("Server error: %v", err)
	}
}

func initDB() (*sql.DB, error) {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://user:password@localhost:5432/tododb?sslmode=disable"
	}

	db, err := sql.Open("postgres", dbURL)
	if err != nil {
		return nil, err
	}

	// Test connection
	err = db.Ping()
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)
	db.SetConnMaxLifetime(5 * time.Minute)

	return db, nil
}

func setupRoutes(authService *AuthService, todoService *TodoService) http.Handler {
	router := NewRouter()

	// Public routes
	router.Post("/api/auth/register", authService.Register)
	router.Post("/api/auth/login", authService.Login)

	// Protected routes
	router.Post("/api/todos", router.AuthMiddleware(todoService.CreateTodo))
	router.Get("/api/todos", router.AuthMiddleware(todoService.GetTodos))
	router.Get("/api/todos/{id}", router.AuthMiddleware(todoService.GetTodo))
	router.Put("/api/todos/{id}", router.AuthMiddleware(todoService.UpdateTodo))
	router.Delete("/api/todos/{id}", router.AuthMiddleware(todoService.DeleteTodo))

	// Health check
	router.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		w.Write([]byte(`{"status": "healthy"}`))
	})

	// Wrap with CORS middleware
	return CORSMiddleware(router.mux)
}
