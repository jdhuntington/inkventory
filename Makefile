.PHONY: dev build build-linux clean deploy frontend install-service

# Development: run frontend dev server + go backend
dev:
	@echo "Start frontend: cd frontend && npm run dev"
	@echo "Start backend:  go run . (with env vars set)"

# Build for current platform
build: frontend
	go build -o inkventory .

# Cross-compile for Linux amd64 (deploy target)
build-linux: frontend
	CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o inkventory-linux-amd64 .

# Build frontend assets
frontend:
	cd frontend && npm ci && npm run build

# Clean build artifacts
clean:
	rm -f inkventory inkventory-linux-amd64
	rm -rf frontend/dist frontend/node_modules

# Deploy: build linux binary, show next steps
deploy: build-linux
	@echo ""
	@echo "Binary ready: ./inkventory-linux-amd64"
	@echo ""
	@echo "On your server:"
	@echo "  1. sudo useradd -r -s /usr/sbin/nologin inkventory"
	@echo "  2. sudo mkdir -p /var/lib/inkventory"
	@echo "  3. sudo cp inkventory-linux-amd64 /usr/local/bin/inkventory"
	@echo "  4. sudo cp inkventory.service /etc/systemd/system/"
	@echo "  5. echo 'INKVENTORY_USER=admin' | sudo tee /etc/default/inkventory"
	@echo "  6. echo 'INKVENTORY_PASS=<your-password>' | sudo tee -a /etc/default/inkventory"
	@echo "  7. sudo chown -R inkventory:inkventory /var/lib/inkventory"
	@echo "  8. sudo systemctl daemon-reload"
	@echo "  9. sudo systemctl enable --now inkventory"

# Install systemd service (run on the server)
install-service:
	sudo cp inkventory.service /etc/systemd/system/
	sudo systemctl daemon-reload
	@echo "Service installed. Configure /etc/default/inkventory then: sudo systemctl enable --now inkventory"
