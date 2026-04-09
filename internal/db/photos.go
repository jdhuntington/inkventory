package db

type PhotoMeta struct {
	ID          int64  `json:"id"`
	EntityType  string `json:"entityType"`
	EntityID    int64  `json:"entityId"`
	Filename    string `json:"filename"`
	ContentType string `json:"contentType"`
	Caption     string `json:"caption"`
	CreatedAt   string `json:"createdAt"`
}

type Photo struct {
	PhotoMeta
	Data []byte `json:"-"`
}

func (s *Store) ListPhotos(entityType string, entityID int64) ([]PhotoMeta, error) {
	rows, err := s.db.Query(`
		SELECT id, entity_type, entity_id, filename, content_type, caption, created_at
		FROM photos WHERE entity_type=? AND entity_id=? ORDER BY created_at DESC
	`, entityType, entityID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var photos []PhotoMeta
	for rows.Next() {
		var p PhotoMeta
		if err := rows.Scan(&p.ID, &p.EntityType, &p.EntityID, &p.Filename, &p.ContentType, &p.Caption, &p.CreatedAt); err != nil {
			return nil, err
		}
		photos = append(photos, p)
	}
	return photos, rows.Err()
}

func (s *Store) GetPhoto(id int64) (*Photo, error) {
	var p Photo
	err := s.db.QueryRow(`
		SELECT id, entity_type, entity_id, filename, content_type, caption, created_at, data
		FROM photos WHERE id=?
	`, id).Scan(&p.ID, &p.EntityType, &p.EntityID, &p.Filename, &p.ContentType, &p.Caption, &p.CreatedAt, &p.Data)
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (s *Store) CreatePhoto(p *Photo) error {
	res, err := s.db.Exec(`
		INSERT INTO photos (entity_type, entity_id, filename, content_type, data, caption)
		VALUES (?, ?, ?, ?, ?, ?)
	`, p.EntityType, p.EntityID, p.Filename, p.ContentType, p.Data, p.Caption)
	if err != nil {
		return err
	}
	p.ID, _ = res.LastInsertId()
	return nil
}

func (s *Store) DeletePhoto(id int64) error {
	_, err := s.db.Exec("DELETE FROM photos WHERE id=?", id)
	return err
}
