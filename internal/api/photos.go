package api

import (
	"database/sql"
	"io"
	"net/http"
	"strconv"

	"inkventory/internal/db"
)

const maxUploadSize = 10 << 20 // 10MB

func (s *Server) listEntityPhotos(w http.ResponseWriter, r *http.Request) {
	entityType := r.PathValue("entityType")
	entityID, err := strconv.ParseInt(r.PathValue("entityId"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	// Map plural route params to singular entity types
	typeMap := map[string]string{"pens": "pen", "inks": "ink", "fills": "fill", "samples": "sample", "papers": "paper"}
	mapped, ok := typeMap[entityType]
	if !ok {
		http.Error(w, `{"error":"invalid entity type"}`, http.StatusBadRequest)
		return
	}
	photos, err := s.store.ListPhotos(mapped, entityID)
	if err != nil {
		httpError(w, err)
		return
	}
	if photos == nil {
		photos = []db.PhotoMeta{}
	}
	writeJSON(w, photos)
}

func (s *Server) getPhoto(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	photo, err := s.store.GetPhoto(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, photo.PhotoMeta)
}

func (s *Server) getPhotoData(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	photo, err := s.store.GetPhoto(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	w.Header().Set("Content-Type", photo.ContentType)
	w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	w.Write(photo.Data)
}

func (s *Server) uploadPhoto(w http.ResponseWriter, r *http.Request) {
	entityType := r.PathValue("entityType")
	entityID, err := strconv.ParseInt(r.PathValue("entityId"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	typeMap := map[string]string{"pens": "pen", "inks": "ink", "fills": "fill", "samples": "sample", "papers": "paper"}
	mapped, ok := typeMap[entityType]
	if !ok {
		http.Error(w, `{"error":"invalid entity type"}`, http.StatusBadRequest)
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxUploadSize)
	if err := r.ParseMultipartForm(maxUploadSize); err != nil {
		http.Error(w, `{"error":"file too large (max 10MB)"}`, http.StatusBadRequest)
		return
	}

	file, header, err := r.FormFile("file")
	if err != nil {
		http.Error(w, `{"error":"file required"}`, http.StatusBadRequest)
		return
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		httpError(w, err)
		return
	}

	photo := &db.Photo{
		PhotoMeta: db.PhotoMeta{
			EntityType:  mapped,
			EntityID:    entityID,
			Filename:    header.Filename,
			ContentType: header.Header.Get("Content-Type"),
			Caption:     r.FormValue("caption"),
		},
		Data: data,
	}

	if err := s.store.CreatePhoto(photo); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, photo.PhotoMeta)
}

func (s *Server) deletePhoto(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeletePhoto(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
