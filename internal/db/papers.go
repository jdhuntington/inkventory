package db

import "time"

type Paper struct {
	ID           int64  `json:"id"`
	Manufacturer string `json:"manufacturer"`
	Name         string `json:"name"`
	Format       string `json:"format"`
	Size         string `json:"size"`
	Color        string `json:"color"`
	WeightGSM    int    `json:"weightGsm"`
	Ruling       string `json:"ruling"`
	Tooth        string `json:"tooth"`
	Coating      string `json:"coating"`
	Notes        string `json:"notes"`
	AcquiredDate string `json:"acquiredDate"`
	CreatedAt    string `json:"createdAt"`
	UpdatedAt    string `json:"updatedAt"`
	PhotoCount   int    `json:"photoCount"`
}

func (s *Store) ListPapers() ([]Paper, error) {
	rows, err := s.db.Query(`
		SELECT p.id, p.manufacturer, p.name, p.format, p.size, p.color,
			p.weight_gsm, p.ruling, p.tooth, p.coating, p.notes,
			p.acquired_date, p.created_at, p.updated_at,
			(SELECT COUNT(*) FROM photos WHERE entity_type='paper' AND entity_id=p.id) as photo_count
		FROM papers p ORDER BY p.manufacturer, p.name
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var papers []Paper
	for rows.Next() {
		var p Paper
		if err := rows.Scan(&p.ID, &p.Manufacturer, &p.Name, &p.Format, &p.Size,
			&p.Color, &p.WeightGSM, &p.Ruling, &p.Tooth, &p.Coating,
			&p.Notes, &p.AcquiredDate, &p.CreatedAt, &p.UpdatedAt, &p.PhotoCount); err != nil {
			return nil, err
		}
		papers = append(papers, p)
	}
	return papers, rows.Err()
}

func (s *Store) GetPaper(id int64) (*Paper, error) {
	var p Paper
	err := s.db.QueryRow(`
		SELECT p.id, p.manufacturer, p.name, p.format, p.size, p.color,
			p.weight_gsm, p.ruling, p.tooth, p.coating, p.notes,
			p.acquired_date, p.created_at, p.updated_at,
			(SELECT COUNT(*) FROM photos WHERE entity_type='paper' AND entity_id=p.id) as photo_count
		FROM papers p WHERE p.id = ?
	`, id).Scan(&p.ID, &p.Manufacturer, &p.Name, &p.Format, &p.Size,
		&p.Color, &p.WeightGSM, &p.Ruling, &p.Tooth, &p.Coating,
		&p.Notes, &p.AcquiredDate, &p.CreatedAt, &p.UpdatedAt, &p.PhotoCount)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (s *Store) CreatePaper(p *Paper) error {
	now := time.Now().UTC().Format(time.DateTime)
	res, err := s.db.Exec(`
		INSERT INTO papers (manufacturer, name, format, size, color, weight_gsm, ruling, tooth, coating, notes, acquired_date, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`, p.Manufacturer, p.Name, p.Format, p.Size, p.Color, p.WeightGSM, p.Ruling, p.Tooth, p.Coating, p.Notes, p.AcquiredDate, now, now)
	if err != nil {
		return err
	}
	p.ID, _ = res.LastInsertId()
	p.CreatedAt = now
	p.UpdatedAt = now
	return nil
}

func (s *Store) UpdatePaper(p *Paper) error {
	now := time.Now().UTC().Format(time.DateTime)
	_, err := s.db.Exec(`
		UPDATE papers SET manufacturer=?, name=?, format=?, size=?, color=?,
			weight_gsm=?, ruling=?, tooth=?, coating=?, notes=?, acquired_date=?, updated_at=?
		WHERE id=?
	`, p.Manufacturer, p.Name, p.Format, p.Size, p.Color, p.WeightGSM, p.Ruling, p.Tooth, p.Coating, p.Notes, p.AcquiredDate, now, p.ID)
	if err != nil {
		return err
	}
	p.UpdatedAt = now
	return nil
}

func (s *Store) DeletePaper(id int64) error {
	_, err := s.db.Exec("DELETE FROM papers WHERE id=?", id)
	return err
}
