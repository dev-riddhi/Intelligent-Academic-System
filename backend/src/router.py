from fastapi import APIRouter,Request,Response
from backend.src.routes.employee_auth import auth_routes

router = APIRouter(prefix="/api/v1")

router.include_router(auth_routes)

@router.get("/*/*")
def root(req:Request , res:Response):

    return {

    }