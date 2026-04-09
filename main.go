package main

import (
	"embed"
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"os"

	"inkventory/internal/api"
	"inkventory/internal/db"
)

//go:embed frontend/dist/*
var frontendFS embed.FS

func main() {
	dbPath := envOr("INKVENTORY_DB", "inkventory.db")
	addr := envOr("INKVENTORY_ADDR", ":8080")
	user := os.Getenv("INKVENTORY_USER")
	pass := os.Getenv("INKVENTORY_PASS")

	if user == "" || pass == "" {
		log.Fatal("INKVENTORY_USER and INKVENTORY_PASS must be set")
	}

	store, err := db.Open(dbPath)
	if err != nil {
		log.Fatalf("opening database: %v", err)
	}
	defer store.Close()

	distFS, err := fs.Sub(frontendFS, "frontend/dist")
	if err != nil {
		log.Fatalf("embedded frontend: %v", err)
	}

	router := api.NewRouter(store, user, pass, distFS)

	fmt.Printf("Inkventory running on %s\n", addr)
	log.Fatal(http.ListenAndServe(addr, router))
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
