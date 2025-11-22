package main

import (
	"log"
	"net/http"

	"github.com/rs/cors"
)

// Task represents a single to-do item

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("/tasks", func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodGet {
			getTasks(w, r)
		} else if r.Method == http.MethodPost {
			createTask(w, r)
		} else {
			http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		}
	})

	mux.HandleFunc("/tasks/", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodPut:
			updateTask(w, r)
		case http.MethodDelete:
			deleteTask(w, r)
		default:
			http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		}
	})

	// Serve frontend static files
	fileServer := http.FileServer(http.Dir("../frontend"))
	mux.Handle("/", fileServer)

	// Wrap mux with logging middleware
	loggingHandler := loggingMiddleware(mux)

	// Enable CORS for local frontend
	handler := cors.AllowAll().Handler(loggingHandler)

	log.Println("Server running on http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}
