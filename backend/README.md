# VideoLink Live Backend - MVP

FastAPI + MongoDB backend for the VideoLink Live platform.

## Architecture

```
backend/
  app/
    __init__.py
    main.py              # FastAPI app entry point
    db.py                # MongoDB connection helper
    models.py            # Pydantic models (ExperiencePlan, Room, Clip, User)
    services/
      brightroot.py      # BrightRoot AI orchestration (mock)
      content.py         # Content service (rooms, clips)
      context.py         # User context/profile service
    routers/
      experience.py      # /api/experience/* endpoints
      admin.py           # /api/admin/* endpoints
  seed.py                # MongoDB seed script
  requirements.txt
  .env                   # Environment variables
```

## API Endpoints

### Health Check
- `GET /api/health` - Kubernetes health check

### Experience API
- `GET /api/experience/home` - Get home ExperiencePlan
- `POST /api/experience/wayfinder` - Get Wayfinder ExperiencePlan

### Admin API
- `GET /api/admin/overview` - Get platform metrics

## Database Collections

- **users**: User profiles (Alice, Bob, Charlie)
- **rooms**: Live rooms (Housing Q&A, Business, Mental Health)
- **clips**: Video clips
- **follows**: User follow relationships

## Setup & Run

### 1. Seed Database
```bash
cd /app/backend
python seed.py
```

### 2. Start Backend
```bash
sudo supervisorctl restart backend
```

### 3. Test Endpoints
```bash
# Health check
curl http://localhost:8001/api/health

# Home experience
curl http://localhost:8001/api/experience/home

# Wayfinder
curl -X POST http://localhost:8001/api/experience/wayfinder \
  -H "Content-Type: application/json" \
  -d '{"query": "housing near me", "city": "Madison"}'

# Admin overview
curl http://localhost:8001/api/admin/overview
```

## Environment Variables

From `.env`:
- `MONGO_URL`: MongoDB connection string
- `DB_NAME`: Database name
- `CORS_ORIGINS`: Allowed CORS origins

## Next Steps

1. **LLM Integration**: Replace mock BrightRoot with real OpenAI calls
2. **Authentication**: Add JWT auth for protected routes
3. **Frontend**: Build React UI with Wayfinder, Home, Admin pages
4. **Live Streaming**: Add real-time video/chat features
5. **Testing**: Add pytest test suite
