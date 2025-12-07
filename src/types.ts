export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  facultyId: string;
  departmentId: string;
  batch: string;
  section: string;
  sessionsPerWeek: number;
}

export interface Faculty {
  id: string;
  name: string;
  department: string;
  preferredDays: string[];
  preferredTimes: string[];
  unavailableSlots: TimeSlot[];
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
}

export interface Section {
  id: string;
  departmentId: string;
  batch: string;
  section: string;
  studentCount: number;
}

export interface TimeSlot {
  day: string;
  time: string;
}

export interface ScheduledClass {
  id: string;
  courseId: string;
  day: string;
  time: string;
  roomId: string;
  facultyId: string;
}

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
export const TIME_SLOTS = [
  '08:00-09:30',
  '09:30-11:00',
  '11:00-12:30',
  '12:30-14:00',
  '14:00-15:30',
  '15:30-17:00',
  '17:00-18:30'
];
