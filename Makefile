.PHONY: dev build clean deploy frontend

# Development: run frontend dev server + go backend
dev:
	@echo "Start frontend: cd frontend && npm run dev"
	@echo "Start backend:  go run . (with env vars set)"

# Build everything into a single binary
build: frontend
	go build -o inkventory .

# Build frontend assets
frontend:
	cd frontend && npm ci && npm run build

# Clean build artifacts
clean:
	rm -f inkventory
	rm -rf frontend/dist frontend/node_modules

# Build and deploy (customize the deploy target)
deploy: build
	@echo "Binary ready: ./inkventory"
	@echo "Set INKVENTORY_USER, INKVENTORY_PASS, and optionally INKVENTORY_DB, INKVENTORY_ADDR"
