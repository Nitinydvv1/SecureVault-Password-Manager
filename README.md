# SecureVault Deployment & Containerization Manual

SecureVault is a next-generation, zero-knowledge password manager full-stack application containerized with Docker, Nginx, and MongoDB.

---

## 1. Tech Stack & Infrastructure
- **Frontend**: Vite React v18 + Tailwind CSS v3 + Framer Motion (served by Nginx inside the container network).
- **Backend**: Node.js + Express.js API (runs internally on port 5000, not exposed directly to the host).
- **Database**: MongoDB v7.0 with authentication and persistent volumes.
- **Reverse Proxy / SSL**: Nginx (handling SSL termination, CORS filters, request routing `/api` -> Backend and `/` -> Frontend, rate limiting of 10 req/s, and Gzip compression).

---

## 2. File Structure Layout
```text
securevault/
├── backend/                   # Node API server
│   ├── Dockerfile
│   └── ...
├── frontend/                  # React built files
│   ├── Dockerfile
│   ├── nginx.conf             # Local router fallback config
│   └── ...
├── mongo/
│   └── init.js                # Database admin & index initializer
├── nginx/
│   ├── nginx.conf             # Main proxy server settings
│   └── default.conf           # Rate limiter, routing & SSL blocks
├── docker-compose.yml         # Base multi-container setup
├── docker-compose.dev.yml     # Hot reload volumes & developer port overlays
├── docker-compose.prod.yml    # Production volume maps & security limits
├── Makefile                   # Automation command entries
├── .env.development           # Local development config variables
├── .env.production            # Production config variables
└── README.md                  # Deployment instruction guide
```

---

## 3. Automation Actions (Makefile)

Use the following commands from the root directory:

### Start Local Development (Hot Reload)
Runs development node processes, mounts code folders for live updates, and maps ports to the host (Vite on `5173`, Express API on `5050`, MongoDB on `27017`):
```bash
make dev
```

### Start Production Deployment
Compiles production bundles, Hardens file access permissions, disables host port maps on backend/db, and spawns container networks in the background:
```bash
make prod
```

### Stop Running Containers
Shuts down all active containers safely:
```bash
make down
```

### Inspect Application Logs
Tails output streams of all active services:
```bash
make logs
```

### Create Database Backup
Executes a compressed, gzip archive dump of the database directly to host backups:
```bash
make backup
```

---

## 4. Production Security Hardening Details
1. **Network Separation**: Only the Nginx reverse proxy exposes ports (80/443) to the host. The backend API (5000) and MongoDB (27017) are accessible only internally within the bridge network `securevault_net`.
2. **Read-Only Frontend**: The Nginx frontend container runs with a read-only filesystem (`read_only: true` in Compose) and writes tmp files to ephemeral memory (`tmpfs`).
3. **Non-Root User**: The backend container executes commands as the unprivileged system user `node`.
4. **Rate Limiting**: Nginx restricts connection calls to 10 requests per second per IP with a burst cushion of 20 to protect against brute-forcing and API denial of service.
5. **Database Initialization**: `mongo/init.js` creates a restricted `securevault_app_user` with limited readWrite scope on the app collection, alongside pre-configured unique indexes.

---

## 5. SSL / HTTPS Termination Template
To enable Let's Encrypt certificates in production:
1. Register a domain and point its DNS A-Records to your host server IP.
2. Edit [nginx/default.conf](file:///Users/nitinyadav/Desktop/30days/day%202/nginx/default.conf):
   - Uncomment the Redirect block on port 80.
   - Uncomment the SSL block on port 443, replacing `yourdomain.com` with your active domain name.
3. Configure your certificates volume mounting directories inside [docker-compose.prod.yml](file:///Users/nitinyadav/Desktop/30days/day%202/docker-compose.prod.yml).
