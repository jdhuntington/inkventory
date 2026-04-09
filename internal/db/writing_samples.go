package db

type WritingSample struct {
	ID          int64  `json:"id"`
	Filename    string `json:"filename"`
	ContentType string `json:"contentType"`
	Data        []byte `json:"-"`
	Caption     string `json:"caption"`
	Notes       string `json:"notes"`
	CreatedAt   string `json:"createdAt"`
	RegionCount int    `json:"regionCount"`
}

type SampleRegion struct {
	ID              int64   `json:"id"`
	WritingSampleID int64   `json:"writingSampleId"`
	XPct            float64 `json:"xPct"`
	YPct            float64 `json:"yPct"`
	WPct            float64 `json:"wPct"`
	HPct            float64 `json:"hPct"`
	PenID           *int64  `json:"penId"`
	InkID           *int64  `json:"inkId"`
	PaperID         *int64  `json:"paperId"`
	NibDescription  string  `json:"nibDescription"`
	Notes           string  `json:"notes"`
	CreatedAt       string  `json:"createdAt"`
	// Joined fields
	PenBrand  string `json:"penBrand,omitempty"`
	PenModel  string `json:"penModel,omitempty"`
	InkBrand  string `json:"inkBrand,omitempty"`
	InkName   string `json:"inkName,omitempty"`
	InkColor  string `json:"inkColor,omitempty"`
	PaperMfr  string `json:"paperMfr,omitempty"`
	PaperName string `json:"paperName,omitempty"`
}

func (s *Store) ListWritingSamples() ([]WritingSample, error) {
	rows, err := s.db.Query(`
		SELECT ws.id, ws.filename, ws.content_type, ws.caption, ws.notes, ws.created_at,
			(SELECT COUNT(*) FROM sample_regions WHERE writing_sample_id=ws.id) as region_count
		FROM writing_samples ws ORDER BY ws.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var samples []WritingSample
	for rows.Next() {
		var ws WritingSample
		if err := rows.Scan(&ws.ID, &ws.Filename, &ws.ContentType, &ws.Caption, &ws.Notes,
			&ws.CreatedAt, &ws.RegionCount); err != nil {
			return nil, err
		}
		samples = append(samples, ws)
	}
	return samples, rows.Err()
}

func (s *Store) GetWritingSample(id int64) (*WritingSample, error) {
	var ws WritingSample
	err := s.db.QueryRow(`
		SELECT ws.id, ws.filename, ws.content_type, ws.caption, ws.notes, ws.created_at,
			(SELECT COUNT(*) FROM sample_regions WHERE writing_sample_id=ws.id) as region_count
		FROM writing_samples ws WHERE ws.id = ?
	`, id).Scan(&ws.ID, &ws.Filename, &ws.ContentType, &ws.Caption, &ws.Notes,
		&ws.CreatedAt, &ws.RegionCount)
	if err != nil {
		return nil, err
	}
	return &ws, nil
}

func (s *Store) GetWritingSampleData(id int64) ([]byte, string, error) {
	var data []byte
	var ct string
	err := s.db.QueryRow("SELECT data, content_type FROM writing_samples WHERE id=?", id).Scan(&data, &ct)
	return data, ct, err
}

func (s *Store) CreateWritingSample(ws *WritingSample) error {
	res, err := s.db.Exec(`
		INSERT INTO writing_samples (filename, content_type, data, caption, notes)
		VALUES (?, ?, ?, ?, ?)
	`, ws.Filename, ws.ContentType, ws.Data, ws.Caption, ws.Notes)
	if err != nil {
		return err
	}
	ws.ID, _ = res.LastInsertId()
	return nil
}

func (s *Store) UpdateWritingSample(id int64, caption, notes string) error {
	_, err := s.db.Exec("UPDATE writing_samples SET caption=?, notes=? WHERE id=?", caption, notes, id)
	return err
}

func (s *Store) DeleteWritingSample(id int64) error {
	_, err := s.db.Exec("DELETE FROM writing_samples WHERE id=?", id)
	return err
}

// Regions

func (s *Store) ListSampleRegions(writingSampleID int64) ([]SampleRegion, error) {
	rows, err := s.db.Query(`
		SELECT r.id, r.writing_sample_id, r.x_pct, r.y_pct, r.w_pct, r.h_pct,
			r.pen_id, r.ink_id, r.paper_id, r.nib_description, r.notes, r.created_at,
			COALESCE(p.brand, ''), COALESCE(p.model, ''),
			COALESCE(i.brand, ''), COALESCE(i.name, ''), COALESCE(i.color_hex, ''),
			COALESCE(pa.manufacturer, ''), COALESCE(pa.name, '')
		FROM sample_regions r
		LEFT JOIN pens p ON r.pen_id = p.id
		LEFT JOIN inks i ON r.ink_id = i.id
		LEFT JOIN papers pa ON r.paper_id = pa.id
		WHERE r.writing_sample_id = ?
		ORDER BY r.created_at
	`, writingSampleID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var regions []SampleRegion
	for rows.Next() {
		var r SampleRegion
		if err := rows.Scan(&r.ID, &r.WritingSampleID, &r.XPct, &r.YPct, &r.WPct, &r.HPct,
			&r.PenID, &r.InkID, &r.PaperID, &r.NibDescription, &r.Notes, &r.CreatedAt,
			&r.PenBrand, &r.PenModel, &r.InkBrand, &r.InkName, &r.InkColor,
			&r.PaperMfr, &r.PaperName); err != nil {
			return nil, err
		}
		regions = append(regions, r)
	}
	return regions, rows.Err()
}

func (s *Store) CreateSampleRegion(r *SampleRegion) error {
	res, err := s.db.Exec(`
		INSERT INTO sample_regions (writing_sample_id, x_pct, y_pct, w_pct, h_pct, pen_id, ink_id, paper_id, nib_description, notes)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, r.WritingSampleID, r.XPct, r.YPct, r.WPct, r.HPct, r.PenID, r.InkID, r.PaperID, r.NibDescription, r.Notes)
	if err != nil {
		return err
	}
	r.ID, _ = res.LastInsertId()
	return nil
}

func (s *Store) UpdateSampleRegion(r *SampleRegion) error {
	_, err := s.db.Exec(`
		UPDATE sample_regions SET x_pct=?, y_pct=?, w_pct=?, h_pct=?,
			pen_id=?, ink_id=?, paper_id=?, nib_description=?, notes=?
		WHERE id=?
	`, r.XPct, r.YPct, r.WPct, r.HPct, r.PenID, r.InkID, r.PaperID, r.NibDescription, r.Notes, r.ID)
	return err
}

func (s *Store) DeleteSampleRegion(id int64) error {
	_, err := s.db.Exec("DELETE FROM sample_regions WHERE id=?", id)
	return err
}
