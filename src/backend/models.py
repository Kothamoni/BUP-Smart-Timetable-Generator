"""
Data models for the BUP Smart Timetable system
"""
from pydantic import BaseModel
from typing import List, Optional


class Department(BaseModel):
    id: str  # Short code like "CSE", "EEE"
    name: str


class Section(BaseModel):
    id: str
    department_id: str
    batch: str  # e.g., "2022"
    section: str  # e.g., "A"
    num_students: int


class Faculty(BaseModel):
    id: str
    name: str
    department_id: str
    preferred_days: Optional[List[str]] = None  # e.g., ["Sunday", "Monday"]
    preferred_times: Optional[List[str]] = None  # e.g., ["08:00-09:30", "09:30-11:00"]


class Room(BaseModel):
    id: str
    name: str
    capacity: int
    room_type: str  # e.g., "Lecture", "Lab"


class Course(BaseModel):
    id: str
    code: str
    name: str
    department_id: str
    credit_hours: int
    course_type: str  # "Theory" or "Lab"
    sections: List[str]  # List of section IDs
    faculty_ids: List[str]  # List of faculty IDs who can teach this


class TimeSlot(BaseModel):
    day: str  # Sunday to Thursday
    time: str  # e.g., "08:00-09:30"


class ScheduledClass(BaseModel):
    course_id: str
    course_code: str
    course_name: str
    section_id: str
    faculty_id: str
    faculty_name: str
    room_id: str
    room_name: str
    day: str
    time: str


class Timetable(BaseModel):
    schedule: List[ScheduledClass]
    fitness_score: float
    conflicts: int
