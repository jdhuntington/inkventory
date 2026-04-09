package db

import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

type Store struct {
	db *sql.DB
}

func Open(path string) (*Store, error) {
	db, err := sql.Open("sqlite", path+"?_pragma=journal_mode(wal)&_pragma=foreign_keys(on)")
	if err != nil {
		return nil, fmt.Errorf("open db: %w", err)
	}
	s := &Store{db: db}
	if err := s.migrate(); err != nil {
		db.Close()
		return nil, fmt.Errorf("migrate: %w", err)
	}
	return s, nil
}

func (s *Store) Close() error {
	return s.db.Close()
}

func (s *Store) DB() *sql.DB {
	return s.db
}

func (s *Store) migrate() error {
	_, err := s.db.Exec(`
		CREATE TABLE IF NOT EXISTS pens (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			brand TEXT NOT NULL,
			model TEXT NOT NULL,
			nib_size TEXT NOT NULL DEFAULT '',
			nib_material TEXT NOT NULL DEFAULT '',
			color TEXT NOT NULL DEFAULT '',
			filling_mechanism TEXT NOT NULL DEFAULT '',
			notes TEXT NOT NULL DEFAULT '',
			acquired_date TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS inks (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			brand TEXT NOT NULL,
			name TEXT NOT NULL,
			color_hex TEXT NOT NULL DEFAULT '',
			properties TEXT NOT NULL DEFAULT '',
			notes TEXT NOT NULL DEFAULT '',
			acquired_date TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS fills (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			pen_id INTEGER NOT NULL REFERENCES pens(id) ON DELETE CASCADE,
			ink_id INTEGER NOT NULL REFERENCES inks(id) ON DELETE CASCADE,
			filled_at TEXT NOT NULL DEFAULT (date('now')),
			cleaned_at TEXT NOT NULL DEFAULT '',
			rating INTEGER NOT NULL DEFAULT 0,
			notes TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS photos (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			entity_type TEXT NOT NULL CHECK(entity_type IN ('pen', 'ink', 'fill', 'sample', 'paper')),
			entity_id INTEGER NOT NULL,
			filename TEXT NOT NULL,
			content_type TEXT NOT NULL,
			data BLOB NOT NULL,
			caption TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS papers (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			manufacturer TEXT NOT NULL,
			name TEXT NOT NULL,
			format TEXT NOT NULL DEFAULT '',
			size TEXT NOT NULL DEFAULT '',
			color TEXT NOT NULL DEFAULT '',
			weight_gsm INTEGER NOT NULL DEFAULT 0,
			ruling TEXT NOT NULL DEFAULT '',
			tooth TEXT NOT NULL DEFAULT '',
			coating TEXT NOT NULL DEFAULT '',
			notes TEXT NOT NULL DEFAULT '',
			acquired_date TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now')),
			updated_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS writing_samples (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			filename TEXT NOT NULL,
			content_type TEXT NOT NULL,
			data BLOB NOT NULL,
			caption TEXT NOT NULL DEFAULT '',
			notes TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TABLE IF NOT EXISTS sample_regions (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			writing_sample_id INTEGER NOT NULL REFERENCES writing_samples(id) ON DELETE CASCADE,
			x_pct REAL NOT NULL DEFAULT 0,
			y_pct REAL NOT NULL DEFAULT 0,
			w_pct REAL NOT NULL DEFAULT 0,
			h_pct REAL NOT NULL DEFAULT 0,
			pen_id INTEGER REFERENCES pens(id) ON DELETE SET NULL,
			ink_id INTEGER REFERENCES inks(id) ON DELETE SET NULL,
			paper_id INTEGER REFERENCES papers(id) ON DELETE SET NULL,
			nib_description TEXT NOT NULL DEFAULT '',
			notes TEXT NOT NULL DEFAULT '',
			created_at TEXT NOT NULL DEFAULT (datetime('now'))
		);

		CREATE INDEX IF NOT EXISTS idx_fills_pen ON fills(pen_id);
		CREATE INDEX IF NOT EXISTS idx_fills_ink ON fills(ink_id);
		CREATE INDEX IF NOT EXISTS idx_fills_active ON fills(cleaned_at) WHERE cleaned_at = '';
		CREATE INDEX IF NOT EXISTS idx_photos_entity ON photos(entity_type, entity_id);
		CREATE INDEX IF NOT EXISTS idx_sample_regions_ws ON sample_regions(writing_sample_id);
	`)
	if err != nil {
		return err
	}

	// Add line column to pens and inks (idempotent)
	for _, stmt := range []string{
		`ALTER TABLE pens ADD COLUMN line TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE inks ADD COLUMN line TEXT NOT NULL DEFAULT ''`,
	} {
		s.db.Exec(stmt) // ignore "duplicate column" errors
	}

	return nil
}
