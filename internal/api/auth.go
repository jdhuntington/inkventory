package api

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"sync"
	"time"
)

var (
	sessions   = map[string]time.Time{}
	sessionsMu sync.RWMutex
)

func (s *Server) requireAuth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token := r.Header.Get("Authorization")
		if token == "" {
			http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
			return
		}
		if len(token) > 7 && token[:7] == "Bearer " {
			token = token[7:]
		}

		sessionsMu.RLock()
		expiry, ok := sessions[token]
		sessionsMu.RUnlock()

		if !ok || time.Now().After(expiry) {
			if ok {
				sessionsMu.Lock()
				delete(sessions, token)
				sessionsMu.Unlock()
			}
			http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func (s *Server) login(w http.ResponseWriter, r *http.Request) {
	var creds struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&creds); err != nil {
		http.Error(w, `{"error":"bad request"}`, http.StatusBadRequest)
		return
	}

	userOK := subtle.ConstantTimeCompare([]byte(creds.Username), []byte(s.user)) == 1
	passOK := subtle.ConstantTimeCompare([]byte(creds.Password), []byte(s.pass)) == 1

	if !userOK || !passOK {
		http.Error(w, `{"error":"invalid credentials"}`, http.StatusUnauthorized)
		return
	}

	token := generateToken()
	sessionsMu.Lock()
	sessions[token] = time.Now().Add(7 * 24 * time.Hour)
	sessionsMu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"token": token})
}

func (s *Server) checkAuth(w http.ResponseWriter, r *http.Request) {
	token := r.Header.Get("Authorization")
	if len(token) > 7 && token[:7] == "Bearer " {
		token = token[7:]
	}

	sessionsMu.RLock()
	expiry, ok := sessions[token]
	sessionsMu.RUnlock()

	authed := ok && time.Now().Before(expiry)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]bool{"authenticated": authed})
}

func generateToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return hex.EncodeToString(b)
}
