package api

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"

	"inkventory/internal/db"
)

func (s *Server) listFills(w http.ResponseWriter, r *http.Request) {
	activeOnly := r.URL.Query().Get("active") == "true"
	fills, err := s.store.ListFills(activeOnly)
	if err != nil {
		httpError(w, err)
		return
	}
	if fills == nil {
		fills = []db.Fill{}
	}
	writeJSON(w, fills)
}

func (s *Server) getFill(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	fill, err := s.store.GetFill(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, fill)
}

func (s *Server) listPenFills(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	fills, err := s.store.ListFillsForPen(id)
	if err != nil {
		httpError(w, err)
		return
	}
	if fills == nil {
		fills = []db.Fill{}
	}
	writeJSON(w, fills)
}

func (s *Server) listInkFills(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	fills, err := s.store.ListFillsForInk(id)
	if err != nil {
		httpError(w, err)
		return
	}
	if fills == nil {
		fills = []db.Fill{}
	}
	writeJSON(w, fills)
}

func (s *Server) createFill(w http.ResponseWriter, r *http.Request) {
	var fill db.Fill
	if err := json.NewDecoder(r.Body).Decode(&fill); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	if fill.PenID == 0 || fill.InkID == 0 {
		http.Error(w, `{"error":"penId and inkId are required"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.CreateFill(&fill); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, fill)
}

func (s *Server) updateFill(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var fill db.Fill
	if err := json.NewDecoder(r.Body).Decode(&fill); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	fill.ID = id
	if err := s.store.UpdateFill(&fill); err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, fill)
}

func (s *Server) cleanFill(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.CleanFill(id); err != nil {
		httpError(w, err)
		return
	}
	fill, _ := s.store.GetFill(id)
	writeJSON(w, fill)
}

func (s *Server) deleteFill(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeleteFill(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
