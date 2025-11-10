from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import init_db
from .api import checkin, callback, commands, websocket

app = FastAPI(
    title="Claude Code Remote Control API",
    description="Claude Code Remote Control System API",
    version="0.1.0"
)

# CORS configuration (allow frontend connections)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Should specify exact domains in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(checkin.router, tags=["Check-in"])
app.include_router(callback.router, tags=["Callback"])
app.include_router(commands.router, tags=["Commands"])
app.include_router(websocket.router, tags=["WebSocket"])


@app.on_event("startup")
async def startup_event():
    """Initialize database on application startup"""
    init_db()


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Claude Code Remote Control API",
        "version": "0.1.0",
        "endpoints": {
            "check_in": "/check_in",
            "callback": "/callback",
            "commands": "/commands",
            "devices": "/devices",
            "results": "/results",
            "websocket": "/ws"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}
