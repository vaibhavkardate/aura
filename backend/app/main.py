import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load local environment variables if any
load_dotenv()

from .db.database import engine, Base
from .api.routes import router as api_router

app = FastAPI(
    title="Aura AI API",
    description="Cognitive Behavioral Habit Intervention Agent Engine Backend",
    version="1.0.0"
)

# CORS configurations (securely locked down to allowed origins in env)
raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom Middleware for Security Headers (Clickjacking, MIME sniffing, etc.)
@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none';"
    return response

# Include core routes
app.include_router(api_router, prefix="/api")

@app.on_event("startup")
async def startup_event():
    # Automatically initialize SQLite or Postgres database tables
    async with engine.begin() as conn:
        # Create schema tables if not exist
        await conn.run_sync(Base.metadata.create_all)
    print("Aura Database tables initialized successfully.")

@app.get("/")
async def root():
    return {
        "status": "healthy",
        "app": "Aura AI Backend Engine",
        "mode": "Active"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
