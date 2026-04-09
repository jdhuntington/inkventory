package api

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strconv"

	"inkventory/internal/db"
)

func (s *Server) listPapers(w http.ResponseWriter, r *http.Request) {
	papers, err := s.store.ListPapers()
	if err != nil {
		httpError(w, err)
		return
	}
	if papers == nil {
		papers = []db.Paper{}
	}
	writeJSON(w, papers)
}

func (s *Server) getPaper(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	paper, err := s.store.GetPaper(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, paper)
}

func (s *Server) createPaper(w http.ResponseWriter, r *http.Request) {
	var paper db.Paper
	if err := json.NewDecoder(r.Body).Decode(&paper); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	if paper.Manufacturer == "" || paper.Name == "" {
		http.Error(w, `{"error":"manufacturer and name are required"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.CreatePaper(&paper); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, paper)
}

func (s *Server) updatePaper(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var paper db.Paper
	if err := json.NewDecoder(r.Body).Decode(&paper); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	paper.ID = id
	if err := s.store.UpdatePaper(&paper); err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, paper)
}

func (s *Server) deletePaper(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeletePaper(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
