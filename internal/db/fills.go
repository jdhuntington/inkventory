package db

import "time"

type Fill struct {
	ID        int64  `json:"id"`
	PenID     int64  `json:"penId"`
	InkID     int64  `json:"inkId"`
	FilledAt  string `json:"filledAt"`
	CleanedAt string `json:"cleanedAt"`
	Rating    int    `json:"rating"`
	Notes     string `json:"notes"`
	CreatedAt string `json:"createdAt"`
	// Joined fields
	PenBrand string `json:"penBrand,omitempty"`
	PenLine  string `json:"penLine,omitempty"`
	PenModel string `json:"penModel,omitempty"`
	InkBrand string `json:"inkBrand,omitempty"`
	InkLine  string `json:"inkLine,omitempty"`
	InkName  string `json:"inkName,omitempty"`
	InkColor string `json:"inkColor,omitempty"`
}

func (s *Store) ListFills(activeOnly bool) ([]Fill, error) {
	where := ""
	if activeOnly {
		where = "WHERE f.cleaned_at = ''"
	}
	rows, err := s.db.Query(`
		SELECT f.id, f.pen_id, f.ink_id, f.filled_at, f.cleaned_at, f.rating, f.notes, f.created_at,
			p.brand, p.line, p.model, i.brand, i.line, i.name, i.color_hex
		FROM fills f
		JOIN pens p ON f.pen_id = p.id
		JOIN inks i ON f.ink_id = i.id
		`+where+`
		ORDER BY f.filled_at DESC, f.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var fills []Fill
	for rows.Next() {
		var f Fill
		if err := rows.Scan(&f.ID, &f.PenID, &f.InkID, &f.FilledAt, &f.CleanedAt,
			&f.Rating, &f.Notes, &f.CreatedAt,
			&f.PenBrand, &f.PenLine, &f.PenModel, &f.InkBrand, &f.InkLine, &f.InkName, &f.InkColor); err != nil {
			return nil, err
		}
		fills = append(fills, f)
	}
	return fills, rows.Err()
}

func (s *Store) ListFillsForPen(penID int64) ([]Fill, error) {
	rows, err := s.db.Query(`
		SELECT f.id, f.pen_id, f.ink_id, f.filled_at, f.cleaned_at, f.rating, f.notes, f.created_at,
			p.brand, p.line, p.model, i.brand, i.line, i.name, i.color_hex
		FROM fills f
		JOIN pens p ON f.pen_id = p.id
		JOIN inks i ON f.ink_id = i.id
		WHERE f.pen_id = ?
		ORDER BY f.filled_at DESC
	`, penID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var fills []Fill
	for rows.Next() {
		var f Fill
		if err := rows.Scan(&f.ID, &f.PenID, &f.InkID, &f.FilledAt, &f.CleanedAt,
			&f.Rating, &f.Notes, &f.CreatedAt,
			&f.PenBrand, &f.PenLine, &f.PenModel, &f.InkBrand, &f.InkLine, &f.InkName, &f.InkColor); err != nil {
			return nil, err
		}
		fills = append(fills, f)
	}
	return fills, rows.Err()
}

func (s *Store) ListFillsForInk(inkID int64) ([]Fill, error) {
	rows, err := s.db.Query(`
		SELECT f.id, f.pen_id, f.ink_id, f.filled_at, f.cleaned_at, f.rating, f.notes, f.created_at,
			p.brand, p.line, p.model, i.brand, i.line, i.name, i.color_hex
		FROM fills f
		JOIN pens p ON f.pen_id = p.id
		JOIN inks i ON f.ink_id = i.id
		WHERE f.ink_id = ?
		ORDER BY f.filled_at DESC
	`, inkID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var fills []Fill
	for rows.Next() {
		var f Fill
		if err := rows.Scan(&f.ID, &f.PenID, &f.InkID, &f.FilledAt, &f.CleanedAt,
			&f.Rating, &f.Notes, &f.CreatedAt,
			&f.PenBrand, &f.PenLine, &f.PenModel, &f.InkBrand, &f.InkLine, &f.InkName, &f.InkColor); err != nil {
			return nil, err
		}
		fills = append(fills, f)
	}
	return fills, rows.Err()
}

func (s *Store) GetFill(id int64) (*Fill, error) {
	var f Fill
	err := s.db.QueryRow(`
		SELECT f.id, f.pen_id, f.ink_id, f.filled_at, f.cleaned_at, f.rating, f.notes, f.created_at,
			p.brand, p.line, p.model, i.brand, i.line, i.name, i.color_hex
		FROM fills f
		JOIN pens p ON f.pen_id = p.id
		JOIN inks i ON f.ink_id = i.id
		WHERE f.id = ?
	`, id).Scan(&f.ID, &f.PenID, &f.InkID, &f.FilledAt, &f.CleanedAt,
		&f.Rating, &f.Notes, &f.CreatedAt,
		&f.PenBrand, &f.PenLine, &f.PenModel, &f.InkBrand, &f.InkLine, &f.InkName, &f.InkColor)
	if err != nil {
		return nil, err
	}
	return &f, nil
}

func (s *Store) CreateFill(f *Fill) error {
	now := time.Now().UTC().Format(time.DateTime)
	res, err := s.db.Exec(`
		INSERT INTO fills (pen_id, ink_id, filled_at, cleaned_at, rating, notes, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`, f.PenID, f.InkID, f.FilledAt, f.CleanedAt, f.Rating, f.Notes, now)
	if err != nil {
		return err
	}
	f.ID, _ = res.LastInsertId()
	f.CreatedAt = now
	return nil
}

func (s *Store) UpdateFill(f *Fill) error {
	_, err := s.db.Exec(`
		UPDATE fills SET pen_id=?, ink_id=?, filled_at=?, cleaned_at=?, rating=?, notes=?
		WHERE id=?
	`, f.PenID, f.InkID, f.FilledAt, f.CleanedAt, f.Rating, f.Notes, f.ID)
	return err
}

func (s *Store) CleanFill(id int64) error {
	today := time.Now().UTC().Format("2006-01-02")
	_, err := s.db.Exec("UPDATE fills SET cleaned_at=? WHERE id=?", today, id)
	return err
}

func (s *Store) DeleteFill(id int64) error {
	_, err := s.db.Exec("DELETE FROM fills WHERE id=?", id)
	return err
}
