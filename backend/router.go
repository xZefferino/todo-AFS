package main

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"

	"github.com/gorilla/mux"
)

type Router struct {
	mux *mux.Router
}

type HandlerFunc func(http.ResponseWriter, *http.Request)

func NewRouter() *Router {
	return &Router{
		mux: mux.NewRouter(),
	}
}

func (r *Router) Get(path string, handler HandlerFunc) {
	r.mux.HandleFunc(path, handler).Methods(http.MethodGet)
}

func (r *Router) Post(path string, handler HandlerFunc) {
	r.mux.HandleFunc(path, handler).Methods(http.MethodPost)
}

func (r *Router) Put(path string, handler HandlerFunc) {
	r.mux.HandleFunc(path, handler).Methods(http.MethodPut)
}

func (r *Router) Delete(path string, handler HandlerFunc) {
	r.mux.HandleFunc(path, handler).Methods(http.MethodDelete)
}

// AuthMiddleware wraps a handler with authentication check
func (r *Router) AuthMiddleware(handler HandlerFunc) HandlerFunc {
	return func(w http.ResponseWriter, req *http.Request) {
		w.Header().Set("Content-Type", "application/json")

		authHeader := req.Header.Get("Authorization")
		if authHeader == "" {
			w.WriteHeader(http.StatusUnauthorized)
			json.NewEncoder(w).Encode(ErrorResponse{Error: "missing authorization header"})
			return
		}

		parts := strings.SplitN(authHeader, " ", 2)
		if len(parts) != 2 || parts[0] != "Bearer" {
			w.WriteHeader(http.StatusUnauthorized)
			json.NewEncoder(w).Encode(ErrorResponse{Error: "invalid authorization header"})
			return
		}

		token := parts[1]
		claims, err := VerifyToken(token)
		if err != nil {
			w.WriteHeader(http.StatusUnauthorized)
			json.NewEncoder(w).Encode(ErrorResponse{Error: "invalid token"})
			return
		}

		// Add user ID to request context
		ctx := context.WithValue(req.Context(), "userID", claims.UserID)
		handler(w, req.WithContext(ctx))
	}
}

// CORSMiddleware adds CORS headers
func CORSMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}
