import { Course, Faculty, Room, Section, ScheduledClass, DAYS, TIME_SLOTS } from '../types';

export class TimetableGenerator {
  private courses: Course[];
  private faculty: Faculty[];
  private rooms: Room[];
  private sections: Section[];
  private schedule: ScheduledClass[] = [];

  constructor(courses: Course[], faculty: Faculty[], rooms: Room[], sections: Section[]) {
    this.courses = courses;
    this.faculty = faculty;
    this.rooms = rooms;
    this.sections = sections;
  }

  generate(): ScheduledClass[] {
    this.schedule = [];

    console.log('Starting timetable generation...');
    console.log('Courses:', this.courses.length);
    console.log('Faculty:', this.faculty.length);
    console.log('Rooms:', this.rooms.length);
    console.log('Sections:', this.sections.length);

    // Create a list of all class sessions needed
    const sessionsNeeded: Array<{ course: Course; sessionIndex: number }> = [];
    this.courses.forEach(course => {
      for (let i = 0; i < course.sessionsPerWeek; i++) {
        sessionsNeeded.push({ course, sessionIndex: i });
      }
    });

    console.log('Total sessions to schedule:', sessionsNeeded.length);

    // Sort courses by section student count (larger classes first)
    sessionsNeeded.sort((a, b) => {
      const sectionA = this.sections.find(s =>
        s.departmentId === a.course.departmentId &&
        s.batch === a.course.batch &&
        s.section === a.course.section
      );
      const sectionB = this.sections.find(s =>
        s.departmentId === b.course.departmentId &&
        s.batch === b.course.batch &&
        s.section === b.course.section
      );

      const countA = sectionA?.studentCount || 0;
      const countB = sectionB?.studentCount || 0;

      if (countB !== countA) return countB - countA;
      return a.course.code.localeCompare(b.course.code);
    });

    // Try to schedule each session
    let successCount = 0;
    let failCount = 0;

    for (const session of sessionsNeeded) {
      const scheduled = this.scheduleSession(session.course, session.sessionIndex);
      if (scheduled) {
        successCount++;
      } else {
        failCount++;
        console.warn(`❌ Could not schedule: ${session.course.code} - Batch ${session.course.batch} Section ${session.course.section}`);
      }
    }

    console.log(`✅ Successfully scheduled: ${successCount} classes`);
    console.log(`❌ Failed to schedule: ${failCount} classes`);
    console.log('Final schedule size:', this.schedule.length);

    return this.schedule;
  }

  private scheduleSession(course: Course, sessionIndex: number): boolean {
    const assignedFaculty = this.faculty.find(f => f.id === course.facultyId);
    if (!assignedFaculty) {
      console.warn(`No faculty found for course ${course.name}`);
      return false;
    }

    const section = this.sections.find(s =>
      s.departmentId === course.departmentId &&
      s.batch === course.batch &&
      s.section === course.section
    );
    if (!section) {
      console.warn(`No section found for course ${course.code}`);
      return false;
    }

    const suitableRooms = this.rooms.filter(r => r.capacity >= section.studentCount);
    if (suitableRooms.length === 0) {
      console.warn(`No suitable rooms for ${course.code} (needs capacity >= ${section.studentCount})`);
      return false;
    }

    const daysToTry = assignedFaculty.preferredDays.length > 0
      ? [...assignedFaculty.preferredDays, ...DAYS.filter(d => !assignedFaculty.preferredDays.includes(d))]
      : DAYS;

    const timesToTry = assignedFaculty.preferredTimes.length > 0
      ? [...assignedFaculty.preferredTimes, ...TIME_SLOTS.filter(t => !assignedFaculty.preferredTimes.includes(t))]
      : TIME_SLOTS;

    for (const day of daysToTry) {
      for (const time of timesToTry) {
        if (this.canSchedule(course, day, time, assignedFaculty, suitableRooms, section)) {
          const room = this.findBestRoom(suitableRooms, section.studentCount, day, time);
          if (room) {
            this.schedule.push({
              id: `class-${Date.now()}-${Math.random()}`,
              courseId: course.id,
              day,
              time,
              roomId: room.id,
              facultyId: assignedFaculty.id
            });
            return true;
          }
        }
      }
    }

    return false;
  }

  private canSchedule(
    course: Course,
    day: string,
    time: string,
    faculty: Faculty,
    suitableRooms: Room[],
    section: Section
  ): boolean {
    if (this.isFacultyBusy(faculty.id, day, time)) return false;
    if (suitableRooms.every(r => this.isRoomBusy(r.id, day, time))) return false;
    if (this.isSectionBusy(course.departmentId, course.batch, course.section, day, time)) return false;

    // Prevent the same course being scheduled multiple times in the same day
    if (this.isCourseScheduledToday(course, day)) return false;

    return true;
  }

  private isFacultyBusy(facultyId: string, day: string, time: string): boolean {
    return this.schedule.some(s => s.facultyId === facultyId && s.day === day && s.time === time);
  }

  private isRoomBusy(roomId: string, day: string, time: string): boolean {
    return this.schedule.some(s => s.roomId === roomId && s.day === day && s.time === time);
  }

  private isSectionBusy(departmentId: string, batch: string, section: string, day: string, time: string): boolean {
    return this.schedule.some(s => {
      const course = this.courses.find(c => c.id === s.courseId);
      if (!course) return false;
      return course.departmentId === departmentId &&
             course.batch === batch &&
             course.section === section &&
             s.day === day &&
             s.time === time;
    });
  }

  private isCourseScheduledToday(course: Course, day: string): boolean {
    return this.schedule.some(s => s.courseId === course.id && s.day === day);
  }

  private findBestRoom(rooms: Room[], studentCount: number, day: string, time: string): Room | null {
    const availableRooms = rooms.filter(r => !this.isRoomBusy(r.id, day, time));
    if (availableRooms.length === 0) return null;

    // Room with capacity closest to student count
    availableRooms.sort((a, b) => Math.abs(a.capacity - studentCount) - Math.abs(b.capacity - studentCount));
    return availableRooms[0];
  }
}
