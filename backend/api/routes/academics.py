from fastapi import APIRouter
from typing import List

router = APIRouter()

@router.get("/regulations", response_model=List[str])
async def get_regulations():
    """Level 1: Get Regulations (e.g., R2017, R2021)"""
    return []

@router.get("/semesters/{regulation}", response_model=List[str])
async def get_semesters(regulation: str):
    """Level 2: Get Semesters inside a Regulation"""
    return []

@router.get("/courses/{regulation}/{semester}", response_model=List[str])
async def get_courses(regulation: str, semester: str):
    """Level 3: Get Courses inside a Semester"""
    return []

@router.get("/types/{regulation}/{semester}/{course}", response_model=List[str])
async def get_paper_types(regulation: str, semester: str, course: str):
    """Level 3.5: Get Paper Types (e.g. ESE, CAT_1) inside a Course"""
    return []

@router.get("/course_contents/{regulation}/{semester}/{course}")
async def get_course_contents(regulation: str, semester: str, course: str):
    """Get contents of a specific course"""
    return {"folders": [], "files": []}

@router.get("/papers/{regulation}/{semester}/{course}/{paper_type}", response_model=List[str])
async def get_papers(regulation: str, semester: str, course: str, paper_type: str):
    """Level 4: Get Files inside the Paper Type folder"""
    return []

@router.get("/download/{filename:path}")
async def download_file(filename: str):
    """
    Serves the file for download. 
    Note: filename here might need to depend on how the frontend requests it.
    """
    return {"message": "Download functionality not implemented yet", "filename": filename}
