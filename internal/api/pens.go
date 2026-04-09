package api

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"

	"inkventory/internal/db"
)

func (s *Server) listPens(w http.ResponseWriter, r *http.Request) {
	pens, err := s.store.ListPens()
	if err != nil {
		httpError(w, err)
		return
	}
	if pens == nil {
		pens = []db.Pen{}
	}
	writeJSON(w, pens)
}

func (s *Server) getPen(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	pen, err := s.store.GetPen(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, pen)
}

func (s *Server) createPen(w http.ResponseWriter, r *http.Request) {
	var pen db.Pen
	if err := json.NewDecoder(r.Body).Decode(&pen); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	if pen.Brand == "" || pen.Model == "" {
		http.Error(w, `{"error":"brand and model are required"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.CreatePen(&pen); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, pen)
}

func (s *Server) updatePen(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var pen db.Pen
	if err := json.NewDecoder(r.Body).Decode(&pen); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	pen.ID = id
	if err := s.store.UpdatePen(&pen); err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, pen)
}

func (s *Server) deletePen(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeletePen(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
