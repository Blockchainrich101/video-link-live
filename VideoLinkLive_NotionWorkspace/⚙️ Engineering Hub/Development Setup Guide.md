# Development Setup Guide

## Complete Setup Instructions for NestJS + React + PostgreSQL

This guide provides everything needed to set up the VideoLink Live development environment from scratch, including local development and Docker-based deployment.

---

## Prerequisites

Before starting, ensure you have installed:

- **Node.js ≥ 18**
- **npm or yarn**
- **Docker + Docker Compose**
- **Git**

Optional for local development:
- **PostgreSQL 16** (if not using Docker)
- **Redis 7** (if not using Docker)

---

## Monorepo Structure

The VideoLink Live codebase uses a monorepo structure with multiple services:

```
videolink-live/
├── apps/
│   ├── frontend/           # React Web Application
│   └── api-gateway/        # NestJS API Gateway
├── services/
│   ├── brightroot/         # NestJS (AI orchestration)
│   ├── context-profile/    # NestJS (users, preferences)
│   ├── content-live/       # NestJS (rooms, videos)
│   └── analytics/          # NestJS (events)
├── packages/
│   └── shared-types/       # TypeScript types shared across services
├── docker/
│   ├── postgres/           # PostgreSQL initialization scripts
│   └── redis/              # Redis configuration
├── docker-compose.yml
├── package.json            # Root package.json for workspace
└── README.md
```

---

## Quick Start (Docker - Recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/<YOUR_USERNAME>/videolink-live.git
cd videolink-live
```

### Step 2: Install Dependencies

Using npm:
```bash
npm install
```

Or using yarn:
```bash
yarn install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# Database
DATABASE_URL=postgres://videolink:videolink@localhost:5432/videolink_dev
POSTGRES_USER=videolink
POSTGRES_PASSWORD=videolink
POSTGRES_DB=videolink_dev

# Redis
REDIS_URL=redis://localhost:6379

# OpenAI (for BrightRoot)
OPENAI_API_KEY=your_openai_api_key_here

# Service URLs (for Docker networking)
BRIGHTROOT_URL=http://brightroot:4100
CONTEXT_SERVICE_URL=http://context_profile:4200
CONTENT_SERVICE_URL=http://content_live:4300
ANALYTICS_SERVICE_URL=http://analytics:4400
```

### Step 4: Start All Services

```bash
docker-compose up -d
```

This command will:
1. Build all service images
2. Start PostgreSQL and Redis containers
3. Start all NestJS microservices
4. Start the React frontend
5. Set up networking between containers

### Step 5: Verify Services

Check that all services are running:

```bash
docker-compose ps
```

You should see all services with status "Up".

### Step 6: Access Applications

| Service             | URL                                      | Description                    |
|---------------------|------------------------------------------|--------------------------------|
| Frontend            | [http://localhost:3000](http://localhost:3000) | React application              |
| API Gateway         | [http://localhost:4000](http://localhost:4000) | Main API entry point           |
| API Gateway Docs    | [http://localhost:4000/docs](http://localhost:4000/docs) | Swagger documentation          |
| BrightRoot          | [http://localhost:4100](http://localhost:4100) | AI orchestration service       |
| BrightRoot Docs     | [http://localhost:4100/docs](http://localhost:4100/docs) | Swagger documentation          |
| Context/Profile     | [http://localhost:4200](http://localhost:4200) | User context service           |
| Content/Live        | [http://localhost:4300](http://localhost:4300) | Content delivery service       |
| Analytics           | [http://localhost:4400](http://localhost:4400) | Analytics service              |
| PostgreSQL          | `localhost:5432`                         | Database                       |
| Redis               | `localhost:6379`                         | Cache                          |

---

## Local Development (Without Docker)

For active development, you may prefer to run services locally without Docker for faster iteration.

### Step 1: Start PostgreSQL Locally

#### macOS (Homebrew)
```bash
brew install postgresql@16
brew services start postgresql@16
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get install postgresql-16
sudo systemctl start postgresql
```

#### Windows
Download and install from [PostgreSQL website](https://www.postgresql.org/download/windows/)

### Step 2: Create Database

```bash
psql postgres
CREATE DATABASE videolink_dev;
CREATE USER videolink WITH PASSWORD 'videolink';
GRANT ALL PRIVILEGES ON DATABASE videolink_dev TO videolink;
\q
```

### Step 3: Start Redis Locally

#### macOS (Homebrew)
```bash
brew install redis
brew services start redis
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get install redis-server
sudo systemctl start redis-server
```

#### Windows
Download from [Redis website](https://redis.io/download) or use Docker

### Step 4: Run Database Migrations

```bash
# Context/Profile migrations
npm run migration:run --workspace=services/context-profile

# Content/Live migrations
npm run migration:run --workspace=services/content-live

# Analytics migrations
npm run migration:run --workspace=services/analytics
```

### Step 5: Start Services Individually

Open separate terminal windows for each service:

#### API Gateway
```bash
npm run start:dev --workspace=apps/api-gateway
```

#### BrightRoot Orchestrator
```bash
npm run start:dev --workspace=services/brightroot
```

#### Context/Profile Service
```bash
npm run start:dev --workspace=services/context-profile
```

#### Content/Live Engine
```bash
npm run start:dev --workspace=services/content-live
```

#### Analytics Service
```bash
npm run start:dev --workspace=services/analytics
```

#### Frontend
```bash
npm run dev --workspace=apps/frontend
```

---

## Docker Compose Configuration

### Complete docker-compose.yml

**File:** `docker-compose.yml`

```yaml
version: "3.9"

services:

  postgres:
    image: postgres:16
    container_name: videolink_postgres
    restart: always
    environment:
      POSTGRES_USER: videolink
      POSTGRES_PASSWORD: videolink
      POSTGRES_DB: videolink_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./docker/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U videolink"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7
    container_name: videolink_redis
    restart: always
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  api_gateway:
    build:
      context: .
      dockerfile: ./apps/api-gateway/Dockerfile
    container_name: api_gateway
    environment:
      NODE_ENV: development
      PORT: 4000
      DATABASE_URL: postgres://videolink:videolink@postgres:5432/videolink_dev
      REDIS_URL: redis://redis:6379
      BRIGHTROOT_URL: http://brightroot:4100
      CONTEXT_SERVICE_URL: http://context_profile:4200
      CONTENT_SERVICE_URL: http://content_live:4300
      ANALYTICS_SERVICE_URL: http://analytics:4400
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      brightroot:
        condition: service_started
      context_profile:
        condition: service_started
      content_live:
        condition: service_started
      analytics:
        condition: service_started
    ports:
      - "4000:4000"
    volumes:
      - ./apps/api-gateway:/app/apps/api-gateway
      - /app/node_modules
    command: npm run start:dev --workspace=apps/api-gateway

  brightroot:
    build:
      context: .
      dockerfile: ./services/brightroot/Dockerfile
    container_name: brightroot
    environment:
      NODE_ENV: development
      PORT: 4100
      OPENAI_API_KEY: ${OPENAI_API_KEY}
      DATABASE_URL: postgres://videolink:videolink@postgres:5432/videolink_dev
      REDIS_URL: redis://redis:6379
    ports:
      - "4100:4100"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./services/brightroot:/app/services/brightroot
      - /app/node_modules
    command: npm run start:dev --workspace=services/brightroot

  context_profile:
    build:
      context: .
      dockerfile: ./services/context-profile/Dockerfile
    container_name: context_profile
    environment:
      NODE_ENV: development
      PORT: 4200
      DATABASE_URL: postgres://videolink:videolink@postgres:5432/videolink_dev
      REDIS_URL: redis://redis:6379
    ports:
      - "4200:4200"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./services/context-profile:/app/services/context-profile
      - /app/node_modules
    command: npm run start:dev --workspace=services/context-profile

  content_live:
    build:
      context: .
      dockerfile: ./services/content-live/Dockerfile
    container_name: content_live
    environment:
      NODE_ENV: development
      PORT: 4300
      DATABASE_URL: postgres://videolink:videolink@postgres:5432/videolink_dev
      REDIS_URL: redis://redis:6379
    ports:
      - "4300:4300"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./services/content-live:/app/services/content-live
      - /app/node_modules
    command: npm run start:dev --workspace=services/content-live

  analytics:
    build:
      context: .
      dockerfile: ./services/analytics/Dockerfile
    container_name: analytics
    environment:
      NODE_ENV: development
      PORT: 4400
      DATABASE_URL: postgres://videolink:videolink@postgres:5432/videolink_dev
      REDIS_URL: redis://redis:6379
    ports:
      - "4400:4400"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./services/analytics:/app/services/analytics
      - /app/node_modules
    command: npm run start:dev --workspace=services/analytics

  frontend:
    build:
      context: .
      dockerfile: ./apps/frontend/Dockerfile
    container_name: videolink_frontend
    environment:
      NODE_ENV: development
      VITE_API_URL: http://localhost:4000
    ports:
      - "3000:3000"
    depends_on:
      - api_gateway
    volumes:
      - ./apps/frontend:/app/apps/frontend
      - /app/node_modules
    command: npm run dev --workspace=apps/frontend

volumes:
  postgres_data:
  redis_data:
```

---

## Environment Variables Reference

### Root `.env` File

```bash
# Database Configuration
DATABASE_URL=postgres://videolink:videolink@localhost:5432/videolink_dev
POSTGRES_USER=videolink
POSTGRES_PASSWORD=videolink
POSTGRES_DB=videolink_dev

# Redis Configuration
REDIS_URL=redis://localhost:6379

# OpenAI API Key (for BrightRoot)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Service URLs (Docker internal networking)
BRIGHTROOT_URL=http://brightroot:4100
CONTEXT_SERVICE_URL=http://context_profile:4200
CONTENT_SERVICE_URL=http://content_live:4300
ANALYTICS_SERVICE_URL=http://analytics:4400

# JWT Configuration (for authentication)
JWT_SECRET=your-secure-jwt-secret-here
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Node Environment
NODE_ENV=development
```

### Service-Specific .env Files

Each service can have its own `.env` file for specific configuration:

**`services/brightroot/.env`:**
```bash
PORT=4100
OPENAI_API_KEY=sk-your-key
MODEL=gpt-4-turbo-preview
TEMPERATURE=0.2
```

**`services/context-profile/.env`:**
```bash
PORT=4200
SESSION_SECRET=your-session-secret
```

**`apps/frontend/.env`:**
```bash
VITE_API_URL=http://localhost:4000
VITE_WS_URL=ws://localhost:4000
```

---

## Development Workflow Commands

### Start All Services
```bash
docker-compose up -d
```

### Stop All Services
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api_gateway
docker-compose logs -f brightroot
```

### Rebuild Services
```bash
# Rebuild all
docker-compose up -d --build

# Rebuild specific service
docker-compose up -d --build api_gateway
```

### Run Database Migrations
```bash
# Inside container
docker-compose exec context_profile npm run migration:run

# Or locally
npm run migration:run --workspace=services/context-profile
```

### Access Database
```bash
# Using Docker
docker-compose exec postgres psql -U videolink -d videolink_dev

# Or locally
psql -U videolink -d videolink_dev
```

### Access Redis CLI
```bash
# Using Docker
docker-compose exec redis redis-cli

# Or locally
redis-cli
```

---

## Testing

### Run Unit Tests
```bash
# All services
npm test

# Specific service
npm test --workspace=services/brightroot
```

### Run Integration Tests
```bash
npm run test:e2e
```

### Run Tests with Coverage
```bash
npm run test:cov
```

---

## Troubleshooting

### Port Already in Use

If you see "port already in use" errors:

```bash
# Find process using port
lsof -i :4000

# Kill process
kill -9 <PID>
```

### Docker Issues

```bash
# Clean up Docker
docker-compose down -v
docker system prune -a

# Rebuild from scratch
docker-compose up -d --build --force-recreate
```

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Service Not Starting

```bash
# Check service logs
docker-compose logs <service_name>

# Restart service
docker-compose restart <service_name>

# Rebuild service
docker-compose up -d --build <service_name>
```

---

## Production Deployment

### Build Production Images

```bash
# Build all services for production
docker-compose -f docker-compose.prod.yml build

# Tag images
docker tag videolink_api_gateway:latest registry.example.com/videolink/api-gateway:v1.0.0
docker tag videolink_brightroot:latest registry.example.com/videolink/brightroot:v1.0.0
# ... etc for all services
```

### Push to Registry

```bash
docker push registry.example.com/videolink/api-gateway:v1.0.0
docker push registry.example.com/videolink/brightroot:v1.0.0
# ... etc
```

### Deploy to Kubernetes

See [Kubernetes Deployment Guide](./Kubernetes%20Deployment.md) for detailed instructions.

---

## Additional Resources

- [Architecture Overview](../🧠%20BrightRoot%20AI%20System/End-to-End%20Integration%20Guide.md)
- [API Documentation Setup](./Frontend%20&%20API%20Documentation%20Setup.md)
- [BrightRoot Service Implementation](../🧠%20BrightRoot%20AI%20System/BrightRoot%20Service%20Implementation.md)
- [Testing Strategy](../🧠%20BrightRoot%20AI%20System/BrightRoot%20Testing%20Strategy.md)
- [CI/CD Setup](./CI-CD%20Setup%20Guide.md)

---

## Support

For issues or questions:
- Check existing [GitHub Issues](https://github.com/your-org/videolink-live/issues)
- Create a new issue with detailed reproduction steps
- Join our [Discord community](https://discord.gg/videolink-live)

---

## License

This project is licensed under the MIT License - see the LICENSE file for details.
