package api

import "net/http"

type Stats struct {
	TotalPens       int `json:"totalPens"`
	TotalInks       int `json:"totalInks"`
	TotalPapers     int `json:"totalPapers"`
	CurrentlyInked  int `json:"currentlyInked"`
	TotalFills      int `json:"totalFills"`
	WritingSamples  int `json:"writingSamples"`
}

func (s *Server) getStats(w http.ResponseWriter, r *http.Request) {
	var stats Stats
	s.store.DB().QueryRow("SELECT COUNT(*) FROM pens").Scan(&stats.TotalPens)
	s.store.DB().QueryRow("SELECT COUNT(*) FROM inks").Scan(&stats.TotalInks)
	s.store.DB().QueryRow("SELECT COUNT(*) FROM papers").Scan(&stats.TotalPapers)
	s.store.DB().QueryRow("SELECT COUNT(*) FROM fills WHERE cleaned_at = ''").Scan(&stats.CurrentlyInked)
	s.store.DB().QueryRow("SELECT COUNT(*) FROM fills").Scan(&stats.TotalFills)
	s.store.DB().QueryRow("SELECT COUNT(*) FROM writing_samples").Scan(&stats.WritingSamples)
	writeJSON(w, stats)
}
