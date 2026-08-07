from fastapi import APIRouter

auth_routes = APIRouter(prefix="/auth")

@auth_routes.post("/login")
def login():
    return {}


@auth_routes.post("/logout")
def logout():
    return {}


@auth_routes.post("/refresh")
def refresh():
    return {}


@auth_routes.put("/access")
def access():
    return {}