from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .core.config import settings
from .api import auth, dashboard, analysis, reports, alerts, training
from .websocket import live_stream

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="VoxShield Real-Time Voice Clone & Impersonation Detection Enterprise API",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(dashboard.router, prefix=settings.API_V1_STR)
app.include_router(analysis.router, prefix=settings.API_V1_STR)
app.include_router(reports.router, prefix=settings.API_V1_STR)
app.include_router(alerts.router, prefix=settings.API_V1_STR)
app.include_router(training.router, prefix=settings.API_V1_STR)
app.include_router(live_stream.router)

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "VoxShield AI Engine",
        "version": "1.0.0",
        "ml_models": {
            "spectrogram_cnn": "online",
            "wav2vec2_representation": "online",
            "prosody_analyzer": "online",
            "speaker_consistency": "online",
            "context_nlp": "online"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
