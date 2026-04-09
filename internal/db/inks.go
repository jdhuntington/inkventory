package db

import "time"

type Ink struct {
	ID           int64  `json:"id"`
	Brand        string `json:"brand"`
	Line         string `json:"line"`
	Name         string `json:"name"`
	ColorHex     string `json:"colorHex"`
	Properties   string `json:"properties"`
	Notes        string `json:"notes"`
	AcquiredDate string `json:"acquiredDate"`
	CreatedAt    string `json:"createdAt"`
	UpdatedAt    string `json:"updatedAt"`
	PhotoCount   int    `json:"photoCount"`
	SampleCount  int    `json:"sampleCount"`
	InUse        bool   `json:"inUse"`
}

func (s *Store) ListInks() ([]Ink, error) {
	rows, err := s.db.Query(`
		SELECT i.id, i.brand, i.line, i.name, i.color_hex, i.properties, i.notes,
			i.acquired_date, i.created_at, i.updated_at,
			(SELECT COUNT(*) FROM photos WHERE entity_type='ink' AND entity_id=i.id) as photo_count,
			(SELECT COUNT(*) FROM photos WHERE entity_type='sample' AND entity_id=i.id) as sample_count,
			EXISTS(SELECT 1 FROM fills WHERE ink_id=i.id AND cleaned_at='') as in_use
		FROM inks i ORDER BY i.brand, i.name
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var inks []Ink
	for rows.Next() {
		var ink Ink
		if err := rows.Scan(&ink.ID, &ink.Brand, &ink.Line, &ink.Name, &ink.ColorHex, &ink.Properties,
			&ink.Notes, &ink.AcquiredDate, &ink.CreatedAt, &ink.UpdatedAt,
			&ink.PhotoCount, &ink.SampleCount, &ink.InUse); err != nil {
			return nil, err
		}
		inks = append(inks, ink)
	}
	return inks, rows.Err()
}

func (s *Store) GetInk(id int64) (*Ink, error) {
	var ink Ink
	err := s.db.QueryRow(`
		SELECT i.id, i.brand, i.line, i.name, i.color_hex, i.properties, i.notes,
			i.acquired_date, i.created_at, i.updated_at,
			(SELECT COUNT(*) FROM photos WHERE entity_type='ink' AND entity_id=i.id) as photo_count,
			(SELECT COUNT(*) FROM photos WHERE entity_type='sample' AND entity_id=i.id) as sample_count,
			EXISTS(SELECT 1 FROM fills WHERE ink_id=i.id AND cleaned_at='') as in_use
		FROM inks i WHERE i.id = ?
	`, id).Scan(&ink.ID, &ink.Brand, &ink.Line, &ink.Name, &ink.ColorHex, &ink.Properties,
		&ink.Notes, &ink.AcquiredDate, &ink.CreatedAt, &ink.UpdatedAt,
		&ink.PhotoCount, &ink.SampleCount, &ink.InUse)
	if err != nil {
		return nil, err
	}
	return &ink, nil
}

func (s *Store) CreateInk(ink *Ink) error {
	now := time.Now().UTC().Format(time.DateTime)
	res, err := s.db.Exec(`
		INSERT INTO inks (brand, line, name, color_hex, properties, notes, acquired_date, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, ink.Brand, ink.Line, ink.Name, ink.ColorHex, ink.Properties, ink.Notes, ink.AcquiredDate, now, now)
	if err != nil {
		return err
	}
	ink.ID, _ = res.LastInsertId()
	ink.CreatedAt = now
	ink.UpdatedAt = now
	return nil
}

func (s *Store) UpdateInk(ink *Ink) error {
	now := time.Now().UTC().Format(time.DateTime)
	_, err := s.db.Exec(`
		UPDATE inks SET brand=?, line=?, name=?, color_hex=?, properties=?, notes=?, acquired_date=?, updated_at=?
		WHERE id=?
	`, ink.Brand, ink.Line, ink.Name, ink.ColorHex, ink.Properties, ink.Notes, ink.AcquiredDate, now, ink.ID)
	if err != nil {
		return err
	}
	ink.UpdatedAt = now
	return nil
}

func (s *Store) DeleteInk(id int64) error {
	_, err := s.db.Exec("DELETE FROM inks WHERE id=?", id)
	return err
}
