package db

import "time"

type Pen struct {
	ID               int64  `json:"id"`
	Brand            string `json:"brand"`
	Line             string `json:"line"`
	Model            string `json:"model"`
	NibSize          string `json:"nibSize"`
	NibMaterial      string `json:"nibMaterial"`
	Color            string `json:"color"`
	FillingMechanism string `json:"fillingMechanism"`
	Notes            string `json:"notes"`
	AcquiredDate     string `json:"acquiredDate"`
	CreatedAt        string `json:"createdAt"`
	UpdatedAt        string `json:"updatedAt"`
	PhotoCount       int    `json:"photoCount"`
	CurrentInk       string `json:"currentInk,omitempty"`
}

func (s *Store) ListPens() ([]Pen, error) {
	rows, err := s.db.Query(`
		SELECT p.id, p.brand, p.line, p.model, p.nib_size, p.nib_material, p.color,
			p.filling_mechanism, p.notes, p.acquired_date, p.created_at, p.updated_at,
			(SELECT COUNT(*) FROM photos WHERE entity_type='pen' AND entity_id=p.id) as photo_count,
			COALESCE((SELECT i.brand || ' ' || i.name FROM fills f JOIN inks i ON f.ink_id=i.id
				WHERE f.pen_id=p.id AND f.cleaned_at='' ORDER BY f.filled_at DESC LIMIT 1), '') as current_ink
		FROM pens p ORDER BY p.brand, p.model
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var pens []Pen
	for rows.Next() {
		var p Pen
		if err := rows.Scan(&p.ID, &p.Brand, &p.Line, &p.Model, &p.NibSize, &p.NibMaterial,
			&p.Color, &p.FillingMechanism, &p.Notes, &p.AcquiredDate,
			&p.CreatedAt, &p.UpdatedAt, &p.PhotoCount, &p.CurrentInk); err != nil {
			return nil, err
		}
		pens = append(pens, p)
	}
	return pens, rows.Err()
}

func (s *Store) GetPen(id int64) (*Pen, error) {
	var p Pen
	err := s.db.QueryRow(`
		SELECT p.id, p.brand, p.line, p.model, p.nib_size, p.nib_material, p.color,
			p.filling_mechanism, p.notes, p.acquired_date, p.created_at, p.updated_at,
			(SELECT COUNT(*) FROM photos WHERE entity_type='pen' AND entity_id=p.id) as photo_count,
			COALESCE((SELECT i.brand || ' ' || i.name FROM fills f JOIN inks i ON f.ink_id=i.id
				WHERE f.pen_id=p.id AND f.cleaned_at='' ORDER BY f.filled_at DESC LIMIT 1), '') as current_ink
		FROM pens p WHERE p.id = ?
	`, id).Scan(&p.ID, &p.Brand, &p.Line, &p.Model, &p.NibSize, &p.NibMaterial,
		&p.Color, &p.FillingMechanism, &p.Notes, &p.AcquiredDate,
		&p.CreatedAt, &p.UpdatedAt, &p.PhotoCount, &p.CurrentInk)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (s *Store) CreatePen(p *Pen) error {
	now := time.Now().UTC().Format(time.DateTime)
	res, err := s.db.Exec(`
		INSERT INTO pens (brand, line, model, nib_size, nib_material, color, filling_mechanism, notes, acquired_date, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, p.Brand, p.Line, p.Model, p.NibSize, p.NibMaterial, p.Color, p.FillingMechanism, p.Notes, p.AcquiredDate, now, now)
	if err != nil {
		return err
	}
	p.ID, _ = res.LastInsertId()
	p.CreatedAt = now
	p.UpdatedAt = now
	return nil
}

func (s *Store) UpdatePen(p *Pen) error {
	now := time.Now().UTC().Format(time.DateTime)
	_, err := s.db.Exec(`
		UPDATE pens SET brand=?, line=?, model=?, nib_size=?, nib_material=?, color=?,
			filling_mechanism=?, notes=?, acquired_date=?, updated_at=?
		WHERE id=?
	`, p.Brand, p.Line, p.Model, p.NibSize, p.NibMaterial, p.Color, p.FillingMechanism, p.Notes, p.AcquiredDate, now, p.ID)
	if err != nil {
		return err
	}
	p.UpdatedAt = now
	return nil
}

func (s *Store) DeletePen(id int64) error {
	_, err := s.db.Exec("DELETE FROM pens WHERE id=?", id)
	return err
}
