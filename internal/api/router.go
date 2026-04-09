package api

import (
	"io/fs"
	"net/http"

	"inkventory/internal/db"
)

type Server struct {
	store *db.Store
	user  string
	pass  string
}

func NewRouter(store *db.Store, user, pass string, frontend fs.FS) http.Handler {
	s := &Server{store: store, user: user, pass: pass}
	mux := http.NewServeMux()

	// API routes - read (public)
	mux.HandleFunc("GET /api/pens", s.listPens)
	mux.HandleFunc("GET /api/pens/{id}", s.getPen)
	mux.HandleFunc("GET /api/inks", s.listInks)
	mux.HandleFunc("GET /api/inks/{id}", s.getInk)
	mux.HandleFunc("GET /api/fills", s.listFills)
	mux.HandleFunc("GET /api/fills/{id}", s.getFill)
	mux.HandleFunc("GET /api/pens/{id}/fills", s.listPenFills)
	mux.HandleFunc("GET /api/inks/{id}/fills", s.listInkFills)
	mux.HandleFunc("GET /api/photos/{id}", s.getPhoto)
	mux.HandleFunc("GET /api/photos/{id}/data", s.getPhotoData)
	mux.HandleFunc("GET /api/{entityType}/{entityId}/photos", s.listEntityPhotos)
	mux.HandleFunc("GET /api/papers", s.listPapers)
	mux.HandleFunc("GET /api/papers/{id}", s.getPaper)
	mux.HandleFunc("GET /api/writing-samples", s.listWritingSamples)
	mux.HandleFunc("GET /api/writing-samples/{id}", s.getWritingSample)
	mux.HandleFunc("GET /api/writing-samples/{id}/image", s.getWritingSampleImage)
	mux.HandleFunc("GET /api/writing-samples/{id}/regions", s.listSampleRegions)
	mux.HandleFunc("GET /api/stats", s.getStats)

	// Auth check
	mux.HandleFunc("GET /api/auth/check", s.checkAuth)
	mux.HandleFunc("POST /api/auth/login", s.login)

	// API routes - write (authenticated)
	mux.Handle("POST /api/pens", s.requireAuth(http.HandlerFunc(s.createPen)))
	mux.Handle("PUT /api/pens/{id}", s.requireAuth(http.HandlerFunc(s.updatePen)))
	mux.Handle("DELETE /api/pens/{id}", s.requireAuth(http.HandlerFunc(s.deletePen)))

	mux.Handle("POST /api/inks", s.requireAuth(http.HandlerFunc(s.createInk)))
	mux.Handle("PUT /api/inks/{id}", s.requireAuth(http.HandlerFunc(s.updateInk)))
	mux.Handle("DELETE /api/inks/{id}", s.requireAuth(http.HandlerFunc(s.deleteInk)))

	mux.Handle("POST /api/fills", s.requireAuth(http.HandlerFunc(s.createFill)))
	mux.Handle("PUT /api/fills/{id}", s.requireAuth(http.HandlerFunc(s.updateFill)))
	mux.Handle("POST /api/fills/{id}/clean", s.requireAuth(http.HandlerFunc(s.cleanFill)))
	mux.Handle("DELETE /api/fills/{id}", s.requireAuth(http.HandlerFunc(s.deleteFill)))

	mux.Handle("POST /api/papers", s.requireAuth(http.HandlerFunc(s.createPaper)))
	mux.Handle("PUT /api/papers/{id}", s.requireAuth(http.HandlerFunc(s.updatePaper)))
	mux.Handle("DELETE /api/papers/{id}", s.requireAuth(http.HandlerFunc(s.deletePaper)))

	mux.Handle("POST /api/writing-samples", s.requireAuth(http.HandlerFunc(s.createWritingSample)))
	mux.Handle("PUT /api/writing-samples/{id}", s.requireAuth(http.HandlerFunc(s.updateWritingSample)))
	mux.Handle("DELETE /api/writing-samples/{id}", s.requireAuth(http.HandlerFunc(s.deleteWritingSample)))
	mux.Handle("POST /api/writing-samples/{id}/regions", s.requireAuth(http.HandlerFunc(s.createSampleRegion)))
	mux.Handle("PUT /api/writing-samples/{id}/regions/{regionId}", s.requireAuth(http.HandlerFunc(s.updateSampleRegion)))
	mux.Handle("DELETE /api/writing-samples/{id}/regions/{regionId}", s.requireAuth(http.HandlerFunc(s.deleteSampleRegion)))

	mux.Handle("POST /api/{entityType}/{entityId}/photos", s.requireAuth(http.HandlerFunc(s.uploadPhoto)))
	mux.Handle("DELETE /api/photos/{id}", s.requireAuth(http.HandlerFunc(s.deletePhoto)))

	// SPA fallback: serve frontend for all non-API routes
	fileServer := http.FileServer(http.FS(frontend))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		// Try to serve the file directly
		f, err := frontend.Open(r.URL.Path[1:]) // strip leading /
		if err != nil {
			// File not found — serve index.html for SPA routing
			index, _ := fs.ReadFile(frontend, "index.html")
			w.Header().Set("Content-Type", "text/html")
			w.Write(index)
			return
		}
		f.Close()
		fileServer.ServeHTTP(w, r)
	})

	return mux
}
