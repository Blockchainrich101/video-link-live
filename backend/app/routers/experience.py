from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from ..models import ExperiencePlan
from ..services import brightroot, context

router = APIRouter(prefix="/experience", tags=["experience"])


class WayfinderInput(BaseModel):
    query: str
    userId: Optional[str] = None
    city: Optional[str] = None


@router.post("/wayfinder", response_model=ExperiencePlan)
def wayfinder(input: WayfinderInput):
    ctx_summary = context.build_context_summary(input.userId)
    plan = brightroot.build_wayfinder_plan(input.query, ctx_summary, input.city)
    return plan


@router.get("/home", response_model=ExperiencePlan)
def home(userId: Optional[str] = None):
    ctx_summary = context.build_context_summary(userId)
    plan = brightroot.build_home_plan(ctx_summary)
    return plan
