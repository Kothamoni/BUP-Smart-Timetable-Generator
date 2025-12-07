import { useState } from 'react';
import { Calendar, Users, BookOpen, MapPin, Upload, Sparkles, Building2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { toast } from "sonner";

import { CourseManager } from './components/CourseManager';
import { FacultyManager } from './components/FacultyManager';
import { RoomManager } from './components/RoomManager';
import { DepartmentManager } from './components/DepartmentManager';
import { SectionManager } from './components/SectionManager';
import { TimetableDisplay } from './components/TimetableDisplay';
import { TimetableGenerator } from './components/TimetableGenerator';
import { CSVUploader } from './components/CSVUploader';
import { Course, Faculty, Room, Department, Section, ScheduledClass } from './types';

import LoginPage from "./components/LoginPage";







export default function App() {
  

  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [schedule, setSchedule] = useState<ScheduledClass[]>([]);
  const [activeTab, setActiveTab] = useState('upload');


  const [isLoggedIn, setIsLoggedIn] = useState(false);

const handleLogout = () => {
  setIsLoggedIn(false);
};

 if (!isLoggedIn) {
  return <LoginPage onLogin={() => setIsLoggedIn(true)} />;
}

  
  const handleGenerateSchedule = () => {
    console.log('Generating timetable with:', {
      courses: courses.length,
      faculty: faculty.length,
      rooms: rooms.length,
      sections: sections.length
    });

    toast.loading('Generating timetable...');

    try {
      const generator = new TimetableGenerator(courses, faculty, rooms, sections);
      const newSchedule = generator.generate();

      console.log('Generated schedule:', newSchedule.length, 'classes');

      const totalSessions = courses.reduce((sum, c) => sum + c.sessionsPerWeek, 0);

      if (newSchedule.length === 0) {
        toast.error('Failed to generate timetable. Check console for details.');
      } else if (newSchedule.length < totalSessions) {
        toast.warning(`Partial schedule generated: ${newSchedule.length}/${totalSessions} classes scheduled`);
      } else {
        toast.success(`Timetable generated successfully! ${newSchedule.length} classes scheduled.`);
      }

      setSchedule(newSchedule);
      setActiveTab('timetable');
    } catch (error) {
      console.error('Error generating timetable:', error);
      toast.error('Error generating timetable. Check console for details.');
    }
  };

  const stats = {
    courses: courses.length,
    faculty: faculty.length,
    rooms: rooms.length,
    departments: departments.length,
    sections: sections.length,
  };

 

  // Main dashboard after login
  

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-indigo-600">
              <img src="/images/bup.png" alt="BUP Logo" className="h-10 w-auto object-contain" />
              BUP Smart Timetable
            </h1>
            <p className="text-gray-600 mt-1">Automated Course Scheduling System</p>
          </div>
          <div className=" flex flex-col items-center justify-between gap-4">
            <div  className=" flex flex-row items-center justify-between gap-2">
             <Button 
              onClick={handleGenerateSchedule}
              disabled={courses.length === 0 || faculty.length === 0 || rooms.length === 0 || sections.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Sparkles className="w-3 h-4 mr-2" />
              Generate Timetable
            </Button>
               <Button variant="outline" onClick={handleLogout} className="text-red-600 border-red-200 hover:bg-red-50">
                          Logout
  </Button></div>
           

  
  {(courses.length === 0 || faculty.length === 0 || rooms.length === 0 || sections.length === 0) && (
    <p className="text-xs text-gray-500">Add sections, courses, faculty & rooms first</p>
  )}
            
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-600" /> Departments
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-2xl">{stats.departments}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-purple-600" /> Sections
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-2xl">{stats.sections}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" /> Courses
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-2xl">{stats.courses}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-green-600" /> Faculty
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-2xl">{stats.faculty}</div></CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-600" /> Rooms
              </CardTitle>
            </CardHeader>
            <CardContent><div className="text-2xl">{stats.rooms}</div></CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-7 mb-6">
            <TabsTrigger value="upload"><Upload className="w-4 h-4 mr-2" />Upload</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="sections">Sections</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="faculty">Faculty</TabsTrigger>
            <TabsTrigger value="rooms">Rooms</TabsTrigger>
            <TabsTrigger value="timetable">Timetable</TabsTrigger>
          </TabsList>

          <TabsContent value="upload"><CSVUploader
            setCourses={setCourses}
            setFaculty={setFaculty}
            setRooms={setRooms}
            setDepartments={setDepartments}
            setSections={setSections}
            sections={sections}
          /></TabsContent>

          <TabsContent value="departments"><DepartmentManager departments={departments} setDepartments={setDepartments} /></TabsContent>
          <TabsContent value="sections"><SectionManager sections={sections} setSections={setSections} departments={departments} /></TabsContent>
          <TabsContent value="courses"><CourseManager courses={courses} setCourses={setCourses} faculty={faculty} departments={departments} sections={sections} /></TabsContent>
          <TabsContent value="faculty"><FacultyManager faculty={faculty} setFaculty={setFaculty} /></TabsContent>
          <TabsContent value="rooms"><RoomManager rooms={rooms} setRooms={setRooms} /></TabsContent>
          <TabsContent value="timetable"><TimetableDisplay schedule={schedule} courses={courses} faculty={faculty} rooms={rooms} departments={departments} sections={sections} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
