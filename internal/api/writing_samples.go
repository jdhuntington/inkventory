package api

import (
	"database/sql"
	"encoding/json"
	"io"
	"net/http"
	"strconv"

	"inkventory/internal/db"
)

func (s *Server) listWritingSamples(w http.ResponseWriter, r *http.Request) {
	samples, err := s.store.ListWritingSamples()
	if err != nil {
		httpError(w, err)
		return
	}
	if samples == nil {
		samples = []db.WritingSample{}
	}
	writeJSON(w, samples)
}

func (s *Server) getWritingSample(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	ws, err := s.store.GetWritingSample(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, ws)
}

func (s *Server) getWritingSampleImage(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	data, ct, err := s.store.GetWritingSampleData(id)
	if err == sql.ErrNoRows {
		http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
		return
	}
	if err != nil {
		httpError(w, err)
		return
	}
	w.Header().Set("Content-Type", ct)
	w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	w.Write(data)
}

func (s *Server) createWritingSample(w http.ResponseWriter, r *http.Request) {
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

	ws := &db.WritingSample{
		Filename:    header.Filename,
		ContentType: header.Header.Get("Content-Type"),
		Data:        data,
		Caption:     r.FormValue("caption"),
		Notes:       r.FormValue("notes"),
	}

	if err := s.store.CreateWritingSample(ws); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, ws)
}

func (s *Server) updateWritingSample(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var body struct {
		Caption string `json:"caption"`
		Notes   string `json:"notes"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.UpdateWritingSample(id, body.Caption, body.Notes); err != nil {
		httpError(w, err)
		return
	}
	ws, _ := s.store.GetWritingSample(id)
	writeJSON(w, ws)
}

func (s *Server) deleteWritingSample(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeleteWritingSample(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// Regions

func (s *Server) listSampleRegions(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	regions, err := s.store.ListSampleRegions(id)
	if err != nil {
		httpError(w, err)
		return
	}
	if regions == nil {
		regions = []db.SampleRegion{}
	}
	writeJSON(w, regions)
}

func (s *Server) createSampleRegion(w http.ResponseWriter, r *http.Request) {
	wsID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var region db.SampleRegion
	if err := json.NewDecoder(r.Body).Decode(&region); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	region.WritingSampleID = wsID
	if err := s.store.CreateSampleRegion(&region); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusCreated)
	writeJSON(w, region)
}

func (s *Server) updateSampleRegion(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("regionId"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var region db.SampleRegion
	if err := json.NewDecoder(r.Body).Decode(&region); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}
	region.ID = id
	if err := s.store.UpdateSampleRegion(&region); err != nil {
		httpError(w, err)
		return
	}
	writeJSON(w, region)
}

func (s *Server) deleteSampleRegion(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("regionId"), 10, 64)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	if err := s.store.DeleteSampleRegion(id); err != nil {
		httpError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
