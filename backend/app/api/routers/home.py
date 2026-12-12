from fastapi import APIRouter

from app.api.schemas.home import HomePageOut
from app.database.session import SessionDep
from app.services.home import home_service

home_router = APIRouter()


@home_router.get("", response_model=HomePageOut)
async def get_home_page(session: SessionDep):
    return await home_service.get_home_page(session)
