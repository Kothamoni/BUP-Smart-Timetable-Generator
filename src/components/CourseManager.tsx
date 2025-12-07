import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Course, Faculty, Department, Section } from '../types';

interface CourseManagerProps {
  courses: Course[];
  setCourses: (courses: Course[]) => void;
  faculty: Faculty[];
  departments: Department[];
  sections: Section[];
}

export function CourseManager({ courses, setCourses, faculty, departments, sections }: CourseManagerProps) {
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    credits: 3,
    facultyId: '',
    departmentId: '',
    batch: '',
    section: '',
    sessionsPerWeek: 2
  });

  const handleAdd = () => {
    if (newCourse.code && newCourse.name && newCourse.facultyId && newCourse.departmentId && newCourse.batch && newCourse.section) {
      const course: Course = {
        id: `course-${Date.now()}`,
        ...newCourse
      };
      setCourses([...courses, course]);
      setNewCourse({
        code: '',
        name: '',
        credits: 3,
        facultyId: '',
        departmentId: '',
        batch: '',
        section: '',
        sessionsPerWeek: 2
      });
    }
  };

  const handleDelete = (id: string) => {
    setCourses(courses.filter(c => c.id !== id));
  };

  const filteredSections = sections.filter(s => s.departmentId === newCourse.departmentId);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Course</CardTitle>
          <CardDescription>Enter course details and assign to section</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="code">Course Code</Label>
              <Input
                id="code"
                placeholder="e.g., CSE101"
                value={newCourse.code}
                onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="name">Course Name</Label>
              <Input
                id="name"
                placeholder="e.g., Programming"
                value={newCourse.name}
                onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="credits">Credits</Label>
              <Input
                id="credits"
                type="number"
                min="1"
                max="6"
                value={newCourse.credits}
                onChange={(e) => setNewCourse({ ...newCourse, credits: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="faculty">Assigned Faculty</Label>
              <Select value={newCourse.facultyId} onValueChange={(value) => setNewCourse({ ...newCourse, facultyId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select faculty" />
                </SelectTrigger>
                <SelectContent>
                  {faculty.map(f => (
                    <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dept">Department</Label>
              <Select 
                value={newCourse.departmentId} 
                onValueChange={(value) => setNewCourse({ ...newCourse, departmentId: value, batch: '', section: '' })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(d => (
                    <SelectItem key={d.id} value={d.id}>{d.code}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="batch">Batch</Label>
              <Input
                id="batch"
                placeholder="e.g., 2022"
                value={newCourse.batch}
                onChange={(e) => setNewCourse({ ...newCourse, batch: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="sec">Section</Label>
              <Input
                id="sec"
                placeholder="e.g., A"
                value={newCourse.section}
                onChange={(e) => setNewCourse({ ...newCourse, section: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="sessions">Sessions Per Week</Label>
              <Input
                id="sessions"
                type="number"
                min="1"
                max="5"
                value={newCourse.sessionsPerWeek}
                onChange={(e) => setNewCourse({ ...newCourse, sessionsPerWeek: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <Button onClick={handleAdd} className="mt-4 bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Course
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Course List ({courses.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {courses.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No courses added yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Faculty</TableHead>
                  <TableHead>Dept</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead>Sessions/Week</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map(course => {
                  const assignedFaculty = faculty.find(f => f.id === course.facultyId);
                  const dept = departments.find(d => d.id === course.departmentId);
                  return (
                    <TableRow key={course.id}>
                      <TableCell>{course.code}</TableCell>
                      <TableCell>{course.name}</TableCell>
                      <TableCell>{course.credits}</TableCell>
                      <TableCell>{assignedFaculty?.name || 'N/A'}</TableCell>
                      <TableCell><Badge variant="outline">{dept?.code || 'N/A'}</Badge></TableCell>
                      <TableCell>{course.batch}</TableCell>
                      <TableCell><Badge>{course.section}</Badge></TableCell>
                      <TableCell>{course.sessionsPerWeek}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDelete(course.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
