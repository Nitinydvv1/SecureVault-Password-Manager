.PHONY: dev prod down logs backup

dev:
	@echo "Starting SecureVault in DEVELOPMENT hot-reload mode..."
	docker compose -f docker-compose.yml -f docker-compose.dev.yml --env-file .env.development up --build

prod:
	@echo "Building and starting SecureVault in PRODUCTION mode..."
	docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env.production up -d --build

down:
	@echo "Stopping all SecureVault containers..."
	docker compose down

logs:
	@echo "Tailing service logs..."
	docker compose logs -f

backup:
	@echo "Dumping SecureVault database backup..."
	@mkdir -p backups
	docker exec -t securevault_db mongodump --username db_admin --password db_admin_password_secret --authenticationDatabase admin --db securevault --archive --gzip > backups/backup_$(shell date +%Y%m%d_%H%M%S).archive.gz
	@echo "Backup saved successfully inside ./backups/ folder."
