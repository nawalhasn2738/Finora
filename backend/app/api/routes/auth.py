from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select
from datetime import datetime, timedelta
import jwt
import bcrypt

from app.data.db import get_db
from app.models.user import User, UserCreate, UserLogin

router = APIRouter(prefix="/auth", tags=["auth"])

SECRET_KEY = "finora_industry_secret_key_change_me_later"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 # 1 Week expiry

def get_password_hash(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

@router.post("/register")
def register_user(payload: UserCreate, db: Session = Depends(get_db)):
    result = db.execute(select(User).where(User.email == payload.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="User with this email already exists.")
        
    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=get_password_hash(payload.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Auto-login upon registration
    access_token = create_access_token(data={"sub": user.email, "name": user.name})
    return {"access_token": access_token, "token_type": "bearer", "name": user.name, "email": user.email}

@router.post("/login")
def login_user(payload: UserLogin, db: Session = Depends(get_db)):
    result = db.execute(select(User).where(User.email == payload.email))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
        
    access_token = create_access_token(data={"sub": user.email, "name": user.name})
    return {"access_token": access_token, "token_type": "bearer", "name": user.name, "email": user.email}

@router.post("/google")
def google_auth(payload: dict, db: Session = Depends(get_db)):
    """Receives parsed Google OAuth profile. Registers if new, logs in if exists."""
    email = payload.get("email")
    name = payload.get("name")
    
    if not email:
        raise HTTPException(status_code=400, detail="Google authentication payload missing email.")
        
    result = db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()
    
    if not user:
        # Silently register Google OAuth User
        user = User(
            name=name or "Google User",
            email=email,
            # Create an impossible hash so they can never normally log in without Google
            hashed_password=get_password_hash("OAUTH_PLACEHOLDER_IMPOSSIBLE_PWD_01293") 
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access_token = create_access_token(data={"sub": user.email, "name": user.name})
    return {"access_token": access_token, "token_type": "bearer", "name": user.name, "email": user.email, "picture": payload.get("picture")}
