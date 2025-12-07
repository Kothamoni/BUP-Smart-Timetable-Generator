"""
CSV parsing utilities for the BUP Smart Timetable system
"""
import pandas as pd
from typing import List, Dict
from models import Department, Section, Faculty, Room, Course
import io


def parse_departments_csv(file_content: bytes) -> List[Department]:
    """
    Parse departments CSV file
    Expected columns: id, name
    Example: CSE, Computer Science and Engineering
    """
    df = pd.read_csv(io.BytesIO(file_content))
    departments = []
    
    for _, row in df.iterrows():
        departments.append(Department(
            id=str(row['id']).strip(),
            name=str(row['name']).strip()
        ))
    
    return departments


def parse_sections_csv(file_content: bytes) -> List[Section]:
    """
    Parse sections CSV file
    Expected columns: id, department_id, batch, section, num_students
    Example: CSE2022A, CSE, 2022, A, 45
    """
    df = pd.read_csv(io.BytesIO(file_content))
    sections = []
    
    for _, row in df.iterrows():
        sections.append(Section(
            id=str(row['id']).strip(),
            department_id=str(row['department_id']).strip(),
            batch=str(row['batch']).strip(),
            section=str(row['section']).strip(),
            num_students=int(row['num_students'])
        ))
    
    return sections


def parse_faculty_csv(file_content: bytes) -> List[Faculty]:
    """
    Parse faculty CSV file
    Expected columns: id, name, department_id, preferred_days, preferred_times
    Example: F001, Dr. John Doe, CSE, "Sunday,Monday", "08:00-09:30,09:30-11:00"
    """
    df = pd.read_csv(io.BytesIO(file_content))
    faculty_list = []
    
    for _, row in df.iterrows():
        preferred_days = None
        preferred_times = None
        
        if pd.notna(row.get('preferred_days')):
            preferred_days = [d.strip() for d in str(row['preferred_days']).split(',')]
        
        if pd.notna(row.get('preferred_times')):
            preferred_times = [t.strip() for t in str(row['preferred_times']).split(',')]
        
        faculty_list.append(Faculty(
            id=str(row['id']).strip(),
            name=str(row['name']).strip(),
            department_id=str(row['department_id']).strip(),
            preferred_days=preferred_days,
            preferred_times=preferred_times
        ))
    
    return faculty_list


def parse_rooms_csv(file_content: bytes) -> List[Room]:
    """
    Parse rooms CSV file
    Expected columns: id, name, capacity, room_type
    Example: R101, Room 101, 50, Lecture
    """
    df = pd.read_csv(io.BytesIO(file_content))
    rooms = []
    
    for _, row in df.iterrows():
        rooms.append(Room(
            id=str(row['id']).strip(),
            name=str(row['name']).strip(),
            capacity=int(row['capacity']),
            room_type=str(row['room_type']).strip()
        ))
    
    return rooms


def parse_courses_csv(file_content: bytes) -> List[Course]:
    """
    Parse courses CSV file
    Expected columns: id, code, name, department_id, credit_hours, course_type, sections, faculty_ids
    Example: C001, CSE101, Programming, CSE, 3, Theory, "CSE2022A,CSE2022B", "F001,F002"
    """
    df = pd.read_csv(io.BytesIO(file_content))
    courses = []
    
    for _, row in df.iterrows():
        sections = [s.strip() for s in str(row['sections']).split(',')]
        faculty_ids = [f.strip() for f in str(row['faculty_ids']).split(',')]
        
        courses.append(Course(
            id=str(row['id']).strip(),
            code=str(row['code']).strip(),
            name=str(row['name']).strip(),
            department_id=str(row['department_id']).strip(),
            credit_hours=int(row['credit_hours']),
            course_type=str(row['course_type']).strip(),
            sections=sections,
            faculty_ids=faculty_ids
        ))
    
    return courses


def validate_data_integrity(
    departments: List[Department],
    sections: List[Section],
    faculty: List[Faculty],
    rooms: List[Room],
    courses: List[Course]
) -> Dict[str, List[str]]:
    """
    Validate referential integrity between datasets
    Returns a dictionary of errors if any
    """
    errors = []
    
    dept_ids = {d.id for d in departments}
    section_ids = {s.id for s in sections}
    faculty_ids = {f.id for f in faculty}
    room_ids = {r.id for r in rooms}
    
    # Check sections reference valid departments
    for section in sections:
        if section.department_id not in dept_ids:
            errors.append(f"Section {section.id} references unknown department {section.department_id}")
    
    # Check faculty reference valid departments
    for fac in faculty:
        if fac.department_id not in dept_ids:
            errors.append(f"Faculty {fac.id} references unknown department {fac.department_id}")
    
    # Check courses reference valid departments, sections, and faculty
    for course in courses:
        if course.department_id not in dept_ids:
            errors.append(f"Course {course.id} references unknown department {course.department_id}")
        
        for section_id in course.sections:
            if section_id not in section_ids:
                errors.append(f"Course {course.id} references unknown section {section_id}")
        
        for fac_id in course.faculty_ids:
            if fac_id not in faculty_ids:
                errors.append(f"Course {course.id} references unknown faculty {fac_id}")
    
    return {"errors": errors}
