# AdKing - FastAPI + Next.js + Caddy Setup

This project consists of a FastAPI backend, Next.js frontend, and Caddy reverse proxy, all containerized with Docker and linked together via Docker Compose with auto-reload enabled.

## Architecture

- **Backend**: FastAPI application running on port 8000
- **Frontend**: Next.js application running on port 3000
- **Caddy**: Reverse proxy running on port 80, routing requests to appropriate services

## Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 2.0 or higher)

## Quick Start

### 1. Clone or navigate to the project directory

```bash
cd /Users/drewallace/Business/adking
```

### 2. Start all services

```bash
docker-compose up --build
```

This command will:
- Build all Docker images
- Start the backend, frontend, and Caddy services
- Enable auto-reload for both backend and frontend

### 3. Access the application

- **Frontend**: http://localhost
- **Frontend Health Page**: http://localhost/health
- **Backend API**: http://localhost/api/health
- **Backend Direct**: http://localhost:8000/health (for Postman testing)

## Testing with Postman

### Backend Health Endpoint

You can test the backend health endpoint directly using Postman:

1. **Direct Backend Access** (bypassing Caddy):
   - Method: `GET`
   - URL: `http://localhost:8000/health`
   - This endpoint returns:
     ```json
     {
       "status": "healthy",
       "timestamp": "2024-01-01T12:00:00.000000",
       "service": "adking-api"
     }
     ```

2. **Through Caddy Proxy**:
   - Method: `GET`
   - URL: `http://localhost/api/health`
   - Same response as above

### Frontend Health Page

Navigate to `http://localhost/health` in your browser to see:
- Frontend status (always healthy)
- Backend status (fetched from the API)
- Auto-refreshing every 5 seconds

## Project Structure

```
adking/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   ├── Dockerfile           # Development Docker image (with auto-reload)
│   └── Dockerfile.prod      # Production Docker image
├── frontend/
│   ├── pages/
│   │   ├── index.tsx        # Home page
│   │   └── health.tsx       # Health check page
│   ├── package.json         # Node.js dependencies
│   ├── next.config.ts       # Next.js configuration
│   ├── tsconfig.json        # TypeScript configuration
│   ├── Dockerfile           # Production Docker image
│   └── Dockerfile.dev       # Development Docker image (with auto-reload)
├── caddy/
│   ├── Caddyfile            # Development Caddy configuration
│   └── Caddyfile.prod       # Production Caddy configuration (with HTTPS)
├── docker-compose.yml       # Development Docker Compose configuration
└── docker-compose.prod.yml  # Production Docker Compose configuration
└── README.md                # This file
```

## Development

### Auto-Reload

Both backend and frontend have auto-reload enabled:
- **Backend**: Uses `uvicorn --reload` flag
- **Frontend**: Uses `npm run dev` with volume mounting

Changes to code will automatically trigger a reload in the respective containers.

### Stopping Services

```bash
docker-compose down
```

### Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f caddy
```

### Rebuilding Services

```bash
# Rebuild all services
docker-compose up --build

# Rebuild specific service
docker-compose up --build backend
```

## Architecture & API Routing

### API Routing Strategy

The project uses **Next.js API Routes** as a proxy layer between the frontend and backend. This is a best practice because:

1. **Server-side proxy**: API calls from the browser go through Next.js API routes, which then forward to the backend
2. **Single origin**: Frontend and API appear to come from the same origin, avoiding CORS issues
3. **Flexibility**: Allows for authentication, request transformation, and error handling in the API route layer
4. **Consistency**: Works the same way in development and production

### Request Flow

```
Browser → Next.js API Route (/api/health) → Backend (http://backend:8000/api/health)
```

For direct backend access (e.g., Postman), you can still access:
- Direct backend: `http://localhost:8000/health` or `http://localhost:8000/api/health`
- Through Caddy: `http://localhost/api/health` (Caddy routes `/api/*` directly to backend)

## Health Check Endpoints

### Backend Endpoints

- `GET /health` - Health check endpoint
- `GET /api/health` - Alternative health check endpoint
- `GET /` - Root endpoint with welcome message

### Frontend Pages & API Routes

- `/` - Home page
- `/health` - Health status page (displays both frontend and backend status)
- `/api/health` - Next.js API route that proxies to backend (used by frontend)

## Troubleshooting

### Port Already in Use

If port 80, 3000, or 8000 is already in use, you can modify the ports in `docker-compose.yml`:

```yaml
ports:
  - "8080:80"  # Change external port
```

### Container Won't Start

1. Check logs: `docker-compose logs [service-name]`
2. Verify Docker is running: `docker ps`
3. Check for port conflicts: `lsof -i :80 -i :3000 -i :8000`

### Auto-Reload Not Working

1. Ensure volumes are properly mounted in `docker-compose.yml`
2. Check file permissions
3. Verify the development Dockerfile is being used (Dockerfile.dev for frontend)

## Production Deployment

### Using Production Docker Compose

The project includes a separate production configuration (`docker-compose.prod.yml`) with the following improvements:

- **No auto-reload** - Uses production-optimized builds
- **Resource limits** - CPU and memory constraints
- **No volume mounts** - Code is baked into images
- **HTTPS ready** - Caddy configured for SSL/TLS
- **Environment-based CORS** - Configurable via `CORS_ORIGINS`
- **Multiple workers** - Backend runs with 4 workers
- **Internal networking** - Services communicate via Docker network only

### Production Setup Steps

1. **Set environment variables** (create `.env` file):
   ```bash
   CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
   ```

2. **Update Caddyfile.prod** with your domain:
   ```bash
   # Edit caddy/Caddyfile.prod and replace 'example.com' with your domain
   ```

3. **Build and start production services**:
   ```bash
   docker-compose -f docker-compose.prod.yml up --build -d
   ```

4. **View production logs**:
   ```bash
   docker-compose -f docker-compose.prod.yml logs -f
   ```

5. **Stop production services**:
   ```bash
   docker-compose -f docker-compose.prod.yml down
   ```

### Production Features

- **Backend**: Runs with 4 Uvicorn workers for better performance
- **Frontend**: Optimized Next.js production build
- **Caddy**: Automatic HTTPS with Let's Encrypt (when domain is configured)
- **Security**: Non-root users, resource limits, internal networking
- **Health Checks**: Configured for all services

### Important Production Notes

1. **CORS Configuration**: Set `CORS_ORIGINS` environment variable to your frontend domain(s)
2. **Domain Setup**: Update `caddy/Caddyfile.prod` with your actual domain
3. **SSL Certificates**: Caddy will automatically obtain SSL certificates from Let's Encrypt
4. **Ports**: In production, only ports 80 and 443 are exposed (via Caddy)
5. **Secrets**: Use Docker secrets or environment files for sensitive data
6. **Monitoring**: Consider adding logging and monitoring solutions

## Additional Notes

- The backend health check is accessible from Postman at `http://localhost:8000/health`
- The frontend health page at `http://localhost/health` calls the backend through the Caddy proxy
- All services restart automatically unless manually stopped
- Health checks are configured for the backend service in Docker Compose

