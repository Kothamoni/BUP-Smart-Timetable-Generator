"""
FastAPI Backend for BUP Smart Timetable Arrangement System
AI-driven timetable generation using Genetic Algorithm
"""
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import traceback

from models import Department, Section, Faculty, Room, Course, Timetable
from csv_parser import (
    parse_departments_csv,
    parse_sections_csv,
    parse_faculty_csv,
    parse_rooms_csv,
    parse_courses_csv,
    validate_data_integrity
)
from scheduler import generate_timetable


app = FastAPI(
    title="BUP Smart Timetable API",
    description="AI-driven timetable generation with Genetic Algorithm",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage (replace with database in production)
data_store = {
    "departments": [],
    "sections": [],
    "faculty": [],
    "rooms": [],
    "courses": []
}


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "message": "BUP Smart Timetable API is running",
        "version": "1.0.0"
    }


@app.post("/upload/departments")
async def upload_departments(file: UploadFile = File(...)):
    """
    Upload departments CSV file
    Expected columns: id, name
    """
    try:
        content = await file.read()
        departments = parse_departments_csv(content)
        data_store["departments"] = departments
        
        return {
            "success": True,
            "message": f"Successfully uploaded {len(departments)} departments",
            "count": len(departments),
            "data": [d.dict() for d in departments]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing departments CSV: {str(e)}")


@app.post("/upload/sections")
async def upload_sections(file: UploadFile = File(...)):
    """
    Upload sections CSV file
    Expected columns: id, department_id, batch, section, num_students
    """
    try:
        content = await file.read()
        sections = parse_sections_csv(content)
        data_store["sections"] = sections
        
        return {
            "success": True,
            "message": f"Successfully uploaded {len(sections)} sections",
            "count": len(sections),
            "data": [s.dict() for s in sections]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing sections CSV: {str(e)}")


@app.post("/upload/faculty")
async def upload_faculty(file: UploadFile = File(...)):
    """
    Upload faculty CSV file
    Expected columns: id, name, department_id, preferred_days, preferred_times
    """
    try:
        content = await file.read()
        faculty = parse_faculty_csv(content)
        data_store["faculty"] = faculty
        
        return {
            "success": True,
            "message": f"Successfully uploaded {len(faculty)} faculty members",
            "count": len(faculty),
            "data": [f.dict() for f in faculty]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing faculty CSV: {str(e)}")


@app.post("/upload/rooms")
async def upload_rooms(file: UploadFile = File(...)):
    """
    Upload rooms CSV file
    Expected columns: id, name, capacity, room_type
    """
    try:
        content = await file.read()
        rooms = parse_rooms_csv(content)
        data_store["rooms"] = rooms
        
        return {
            "success": True,
            "message": f"Successfully uploaded {len(rooms)} rooms",
            "count": len(rooms),
            "data": [r.dict() for r in rooms]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing rooms CSV: {str(e)}")


@app.post("/upload/courses")
async def upload_courses(file: UploadFile = File(...)):
    """
    Upload courses CSV file
    Expected columns: id, code, name, department_id, credit_hours, course_type, sections, faculty_ids
    """
    try:
        content = await file.read()
        courses = parse_courses_csv(content)
        data_store["courses"] = courses
        
        return {
            "success": True,
            "message": f"Successfully uploaded {len(courses)} courses",
            "count": len(courses),
            "data": [c.dict() for c in courses]
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing courses CSV: {str(e)}")


@app.get("/data/status")
async def get_data_status():
    """Get current data upload status"""
    return {
        "departments": len(data_store["departments"]),
        "sections": len(data_store["sections"]),
        "faculty": len(data_store["faculty"]),
        "rooms": len(data_store["rooms"]),
        "courses": len(data_store["courses"])
    }


@app.get("/data/all")
async def get_all_data():
    """Get all uploaded data"""
    return {
        "departments": [d.dict() for d in data_store["departments"]],
        "sections": [s.dict() for s in data_store["sections"]],
        "faculty": [f.dict() for f in data_store["faculty"]],
        "rooms": [r.dict() for r in data_store["rooms"]],
        "courses": [c.dict() for c in data_store["courses"]]
    }


@app.post("/validate")
async def validate_data():
    """Validate data integrity"""
    try:
        validation_result = validate_data_integrity(
            data_store["departments"],
            data_store["sections"],
            data_store["faculty"],
            data_store["rooms"],
            data_store["courses"]
        )
        
        if validation_result["errors"]:
            return {
                "valid": False,
                "errors": validation_result["errors"]
            }
        
        return {
            "valid": True,
            "message": "All data is valid and consistent"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Validation error: {str(e)}")


@app.post("/generate")
async def generate_timetable_endpoint(
    population_size: int = 100,
    generations: int = 200
):
    """
    Generate AI-optimized timetable using Genetic Algorithm
    
    Parameters:
    - population_size: Number of individuals in GA population (default: 100)
    - generations: Number of generations to evolve (default: 200)
    """
    try:
        # Validate that all data is uploaded
        if not data_store["departments"]:
            raise HTTPException(status_code=400, detail="No departments data uploaded")
        if not data_store["sections"]:
            raise HTTPException(status_code=400, detail="No sections data uploaded")
        if not data_store["faculty"]:
            raise HTTPException(status_code=400, detail="No faculty data uploaded")
        if not data_store["rooms"]:
            raise HTTPException(status_code=400, detail="No rooms data uploaded")
        if not data_store["courses"]:
            raise HTTPException(status_code=400, detail="No courses data uploaded")
        
        # Validate data integrity
        validation_result = validate_data_integrity(
            data_store["departments"],
            data_store["sections"],
            data_store["faculty"],
            data_store["rooms"],
            data_store["courses"]
        )
        
        if validation_result["errors"]:
            raise HTTPException(
                status_code=400,
                detail=f"Data validation failed: {', '.join(validation_result['errors'])}"
            )
        
        # Generate timetable using GA
        timetable = generate_timetable(
            departments=data_store["departments"],
            sections=data_store["sections"],
            faculty=data_store["faculty"],
            rooms=data_store["rooms"],
            courses=data_store["courses"]
        )
        
        return {
            "success": True,
            "message": "Timetable generated successfully using Genetic Algorithm",
            "timetable": timetable.dict(),
            "stats": {
                "total_classes": len(timetable.schedule),
                "fitness_score": timetable.fitness_score,
                "conflicts": timetable.conflicts
            }
        }
    
    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Error generating timetable: {str(e)}"
        )


@app.delete("/data/clear")
async def clear_all_data():
    """Clear all uploaded data"""
    data_store["departments"] = []
    data_store["sections"] = []
    data_store["faculty"] = []
    data_store["rooms"] = []
    data_store["courses"] = []
    
    return {
        "success": True,
        "message": "All data cleared successfully"
    }


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "components": {
            "api": "online",
            "scheduler": "ready",
            "data_store": "ready"
        },
        "data_loaded": {
            "departments": len(data_store["departments"]) > 0,
            "sections": len(data_store["sections"]) > 0,
            "faculty": len(data_store["faculty"]) > 0,
            "rooms": len(data_store["rooms"]) > 0,
            "courses": len(data_store["courses"]) > 0
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
