from fastapi import APIRouter,Request,Response
from src.routes.auth_routes import auth_routes

router = APIRouter(prefix="/api/v1")

router.include_router(auth_routes)

@router.get("/*/*")
def root(req:Request , res:Response):

    return {

    }