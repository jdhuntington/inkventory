package api

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"

	"inkventory/internal/db"
)

func (s *Server) listInks(w http.ResponseWriter, r *http.Request) {
	inks, err := s.store.ListInks()
	if err != nil {
		httpError(w, err)
		return
	}
	if inks == nil {
		inks = []db.Ink{}
	}
	writeJSON(w, inks)
}

func (s *Server) getInk(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	ink, err := s.store.GetInk(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, ink)
}

func (s *Server) createInk(w http.ResponseWriter, r *http.Request) {
	var ink db.Ink
	if err := json.NewDecoder(r.Body).Decode(&ink); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	if ink.Brand == "" || ink.Name == "" {
		http.Error(w, `{"error":"brand and name are required"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.CreateInk(&ink); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, ink)
}

func (s *Server) updateInk(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var ink db.Ink
	if err := json.NewDecoder(r.Body).Decode(&ink); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	ink.ID = id
	if err := s.store.UpdateInk(&ink); err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, ink)
}

func (s *Server) deleteInk(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeleteInk(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
