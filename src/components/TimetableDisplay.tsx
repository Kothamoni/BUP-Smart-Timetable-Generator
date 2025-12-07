import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { ScheduledClass, Course, Faculty, Room, Department, Section, DAYS, TIME_SLOTS } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from './ui/button';

interface TimetableDisplayProps {
  schedule: ScheduledClass[];
  courses: Course[];
  faculty: Faculty[];
  rooms: Room[];
  departments: Department[];
  sections: Section[];
}

export function TimetableDisplay({ schedule, courses, faculty, rooms, departments, sections }: TimetableDisplayProps) {
  
  const getClassInfo = (scheduledClass: ScheduledClass) => {
    const course = courses.find(c => c.id === scheduledClass.courseId);
    const facultyMember = faculty.find(f => f.id === scheduledClass.facultyId);
    const room = rooms.find(r => r.id === scheduledClass.roomId);
    const dept = departments.find(d => d.id === course?.departmentId);
    return { course, facultyMember, room, dept };
  };

  // Group schedules by department-batch-section
  const groupedSchedules = new Map<string, ScheduledClass[]>();
  schedule.forEach(s => {
    const course = courses.find(c => c.id === s.courseId);
    if (!course) return;
    const key = `${course.departmentId}-${course.batch}-${course.section}`;
    if (!groupedSchedules.has(key)) groupedSchedules.set(key, []);
    groupedSchedules.get(key)!.push(s);
  });

  const stats = {
    totalClasses: schedule.length,
    coursesScheduled: new Set(schedule.map(s => s.courseId)).size,
    totalCourses: courses.length,
  };

  const allCoursesScheduled = stats.coursesScheduled === stats.totalCourses;

 const downloadPDF = () => {
  const doc = new jsPDF();

  Array.from(groupedSchedules.entries()).forEach(([key, sectionSchedule], index) => {
    const firstClass = sectionSchedule[0];
    const course = courses.find(c => c.id === firstClass.courseId);
    if (!course) return;

    const dept = departments.find(d => d.id === course.departmentId);

    // Convert table data, replacing undefined with empty string
    const tableData: (string | number)[][] = sectionSchedule.map((cls, idx) => {
      const { course: clsCourse, facultyMember, room } = getClassInfo(cls);
      return [
        idx + 1,
        clsCourse?.code || '',
        clsCourse?.name || '',
        facultyMember?.name || '',
        room?.name || '',
        dept?.code || '',
        course.batch,
        course.section,
        cls.day,
        cls.time
      ];
    });

    // Use autoTable with type casting
    autoTable(doc as any, {
      head: [['#', 'Course Code', 'Course Name', 'Faculty', 'Room', 'Dept', 'Batch', 'Section', 'Day', 'Time']],
      body: tableData as any,
      startY: index === 0 ? 10 : (doc as any).lastAutoTable?.finalY + 10 || 10,
      theme: 'grid'
    });
  });

  doc.save('timetable.pdf');
};


  return (
    <div className="space-y-6">
      {schedule.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">No timetable generated yet.</p>
            <p className="text-gray-400 text-sm mt-2">Add data and click "Generate Timetable" to create a schedule.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Download PDF Button */}
          <div className="flex justify-end mb-4">
            <Button onClick={downloadPDF} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              Download PDF
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Total Classes Scheduled</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl flex items-center gap-2">
                  {stats.totalClasses} <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Courses Scheduled</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl flex items-center gap-2">
                  {stats.coursesScheduled} / {stats.totalCourses}
                  {allCoursesScheduled ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-orange-600" />}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant={allCoursesScheduled ? "default" : "secondary"} className={allCoursesScheduled ? "bg-green-600" : ""}>
                  {allCoursesScheduled ? "Complete" : "Partial"}
                </Badge>
              </CardContent>
            </Card>
          </div>

          {!allCoursesScheduled && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Some courses could not be scheduled. Try adding more rooms or adjusting faculty preferences.</AlertDescription>
            </Alert>
          )}

          {Array.from(groupedSchedules.entries()).map(([key, sectionSchedule]) => {
            const firstClass = sectionSchedule[0];
            const course = courses.find(c => c.id === firstClass.courseId);
            if (!course) return null;
            const dept = departments.find(d => d.id === course.departmentId);
            const section = sections.find(s => s.departmentId === course.departmentId && s.batch === course.batch && s.section === course.section);

            return (
              <Card key={key}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Badge variant="outline" className="text-base px-3 py-1">{dept?.code || 'N/A'}</Badge>
                    <span>Batch {course.batch} - Section {course.section}</span>
                    <span className="text-sm text-gray-500">({section?.studentCount || 0} students)</span>
                  </CardTitle>
                  <CardDescription>Weekly timetable for this section</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr>
                          <th className="border border-gray-300 bg-gray-100 p-3 text-left min-w-[100px]">Day / Time</th>
                          {TIME_SLOTS.map(time => (
                            <th key={time} className="border border-gray-300 bg-gray-100 p-3 text-center min-w-[160px]">{time}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {DAYS.map(day => (
                          <tr key={day}>
                            <td className="border border-gray-300 p-3 bg-gray-50">{day}</td>
                            {TIME_SLOTS.map(time => {
                              const classForSlot = sectionSchedule.find(sc => sc.day === day && sc.time === time);
                              if (!classForSlot) return <td key={time} className="border border-gray-300 p-2 align-top text-center text-gray-300">-</td>;
                              const { course: classCourse, facultyMember, room } = getClassInfo(classForSlot);
                              return (
                                <td key={time} className="border border-gray-300 p-2 align-top">
                                  <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 text-sm">
                                    <div className="text-indigo-900 mb-1">{classCourse?.code}</div>
                                    <div className="text-indigo-700 text-xs mb-2">{classCourse?.name}</div>
                                    <div className="flex items-center justify-between text-xs text-gray-600 bg-white rounded px-2 py-1 mb-1">
                                      <span className="text-gray-500">Room:</span>
                                      <span>{room?.name}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-gray-600 bg-white rounded px-2 py-1">
                                      <span className="text-gray-500">Faculty:</span>
                                      <span className="truncate ml-1" title={facultyMember?.name}>{facultyMember?.name}</span>
                                    </div>
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </>
      )}
    </div>
  );
}
