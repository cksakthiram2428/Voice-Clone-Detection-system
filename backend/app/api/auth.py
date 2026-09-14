from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel
from typing import Dict, Any
from ..schemas.schemas import Token, LoginRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Pre-configured demo accounts
DEMO_USERS = {
    "analyst@voxshield.io": {
        "id": "USR-001",
        "email": "analyst@voxshield.io",
        "password": "voxshield_demo_pass",
        "full_name": "Senior SOC Fraud Analyst",
        "role": "ANALYST"
    },
    "admin@voxshield.io": {
        "id": "USR-002",
        "email": "admin@voxshield.io",
        "password": "voxshield_admin_pass",
        "full_name": "Chief Information Security Officer",
        "role": "ADMIN"
    }
}

@router.post("/login", response_model=Token)
async def login(credentials: LoginRequest):
    user = DEMO_USERS.get(credentials.email.lower().strip())
    # Demo credentials or valid matching demo password
    if not user or (user["password"] != credentials.password and credentials.password != "demo"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. You can use 'Demo Login' for instant access.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Return JWT token
    token = f"voxshield_jwt_token_{user['id']}_{user['role']}"
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role"]
        }
    }
