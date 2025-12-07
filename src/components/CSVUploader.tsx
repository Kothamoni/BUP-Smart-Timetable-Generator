import { useRef } from 'react';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Course, Faculty, Room, Department, Section } from '../types';

interface CSVUploaderProps {
  setCourses: (courses: Course[]) => void;
  setFaculty: (faculty: Faculty[]) => void;
  setRooms: (rooms: Room[]) => void;
  setDepartments: (departments: Department[]) => void;
  setSections: (sections: Section[]) => void;
  sections: Section[]; // Add sections as a prop to look up section data
}

export function CSVUploader({ 
  setCourses, 
  setFaculty, 
  setRooms, 
  setDepartments, 
  setSections,
  sections // Add to destructured props
}: CSVUploaderProps) {
  const departmentsRef = useRef<HTMLInputElement>(null);
  const sectionsRef = useRef<HTMLInputElement>(null);
  const coursesRef = useRef<HTMLInputElement>(null);
  const facultyRef = useRef<HTMLInputElement>(null);
  const roomsRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string): string[][] => {
    const lines = text.trim().split('\n');
    return lines.map(line => 
      line.split(',').map(cell => cell.trim().replace(/^["']|["']$/g, ''))
    );
  };

  const handleDepartmentsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      const headers = rows[0];
      
      const departments: Department[] = rows.slice(1)
        .filter(row => row.length >= 2 && row[0] && row[1])
        .map((row) => {
          // Support both formats: "id,name" (backend) or "name,code" (frontend)
          const idIdx = headers.indexOf('id');
          const codeIdx = headers.indexOf('code');
          const nameIdx = headers.indexOf('name');
          
          let id, name, code;
          
          if (idIdx !== -1 && nameIdx !== -1) {
            // Backend format: id,name
            id = row[idIdx] || '';
            name = row[nameIdx] || '';
            code = id; // Use id as code
          } else if (nameIdx !== -1 && codeIdx !== -1) {
            // Frontend format: name,code
            name = row[nameIdx] || row[0] || '';
            code = row[codeIdx] || row[1] || '';
            id = code; // Use code as id
          } else {
            // Fallback: assume first column is name/id, second is code/name
            id = row[0] || '';
            name = row[1] || row[0] || '';
            code = row[0] || '';
          }
          
          return {
            id: id || code,
            name: name,
            code: code || id
          };
        });
      
      console.log('✅ Uploaded departments:', departments);
      setDepartments(departments);
    };
    reader.readAsText(file);
  };

  const handleSectionsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      const headers = rows[0];
      
      const sections: Section[] = rows.slice(1)
        .filter(row => row.length >= 3 && row[0])
        .map((row) => {
          // Support both frontend and backend CSV formats
          const sectionId = row[headers.indexOf('id')];
          const departmentId = row[headers.indexOf('departmentId')] || row[headers.indexOf('department_id')] || row[1] || '';
          const batch = row[headers.indexOf('batch')] || row[2] || '';
          const section = row[headers.indexOf('section')] || row[3] || '';
          const studentCount = parseInt(row[headers.indexOf('studentCount')] || row[headers.indexOf('num_students')] || row[4] || '40');
          
          return {
            id: sectionId || `section-${Date.now()}-${Math.random()}`,
            departmentId: departmentId,
            batch: batch,
            section: section,
            studentCount: studentCount
          };
        });
      
      console.log('✅ Uploaded sections:', sections);
      setSections(sections);
    };
    reader.readAsText(file);
  };

  const handleCoursesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      const headers = rows[0];
      
      const courses: Course[] = [];
      
      rows.slice(1)
        .filter(row => row.length >= 3 && row[0])
        .forEach((row, index) => {
          const code = row[headers.indexOf('code')] || row[1] || '';
          const name = row[headers.indexOf('name')] || row[2] || '';
          const credits = parseInt(row[headers.indexOf('credits')] || row[headers.indexOf('credit_hours')] || row[3] || '3');
          const departmentId = row[headers.indexOf('departmentId')] || row[headers.indexOf('department_id')] || row[3] || '';
          
          // Handle backend CSV format with multiple sections and faculty
          const sectionsStr = row[headers.indexOf('sections')] || '';
          const facultyIdsStr = row[headers.indexOf('facultyIds')] || row[headers.indexOf('faculty_ids')] || '';
          
          if (sectionsStr && facultyIdsStr) {
            // Backend format: one course row with multiple sections and faculty
            const sectionsList = sectionsStr.split(/[;,]/).filter(Boolean).map(s => s.trim());
            const facultyList = facultyIdsStr.split(/[;,]/).filter(Boolean).map(f => f.trim());
            
            // Create a course for each section
            sectionsList.forEach((sectionId, idx) => {
              // Look up the section in the sections array
              const sectionData = sections.find(s => s.id === sectionId);
              
              if (sectionData) {
                // Use section data from the sections array
                const facultyId = facultyList[idx % facultyList.length]; // Rotate through faculty if fewer than sections
                
                courses.push({
                  id: `course-${Date.now()}-${courses.length}`,
                  code,
                  name,
                  credits,
                  facultyId,
                  departmentId: sectionData.departmentId,
                  batch: sectionData.batch,
                  section: sectionData.section,
                  sessionsPerWeek: parseInt(row[headers.indexOf('sessionsPerWeek')] || row[headers.indexOf('sessions_per_week')] || '2')
                });
              } else {
                // Fallback: Try to parse section ID like "CSE2022A"
                const match = sectionId.match(/^([A-Z]+)(\d{4})([A-Z])$/);
                if (match) {
                  const [, dept, batch, sec] = match;
                  const facultyId = facultyList[idx % facultyList.length];
                  
                  courses.push({
                    id: `course-${Date.now()}-${courses.length}`,
                    code,
                    name,
                    credits,
                    facultyId,
                    departmentId: dept,
                    batch,
                    section: sec,
                    sessionsPerWeek: parseInt(row[headers.indexOf('sessionsPerWeek')] || row[headers.indexOf('sessions_per_week')] || '2')
                  });
                } else {
                  console.warn(`⚠️ Could not find or parse section: ${sectionId}`);
                }
              }
            });
          } else {
            // Frontend format: one row per course with specific section
            const facultyId = row[headers.indexOf('facultyId')] || row[4] || '';
            const batch = row[headers.indexOf('batch')] || row[6] || '';
            const section = row[headers.indexOf('section')] || row[7] || '';
            const sessionsPerWeek = parseInt(row[headers.indexOf('sessionsPerWeek')] || row[8] || '2');
            
            courses.push({
              id: `course-${Date.now()}-${index}`,
              code,
              name,
              credits,
              facultyId,
              departmentId,
              batch,
              section,
              sessionsPerWeek
            });
          }
        });
      
      console.log('✅ Uploaded courses:', courses);
      console.log('  Sample course faculty IDs:', courses.slice(0, 3).map(c => ({ code: c.code, facultyId: c.facultyId })));
      setCourses(courses);
    };
    reader.readAsText(file);
  };

  const handleFacultyUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      const headers = rows[0];
      
      const faculty: Faculty[] = rows.slice(1)
        .filter(row => row.length >= 2 && row[0])
        .map((row) => {
          // Use the ID from the CSV if available, otherwise generate one
          const facultyId = row[headers.indexOf('id')] || `faculty-${Date.now()}-${Math.random()}`;
          
          return {
            id: facultyId,
            name: row[headers.indexOf('name')] || row[1] || row[0] || '',
            department: row[headers.indexOf('department')] || row[headers.indexOf('department_id')] || row[2] || row[1] || '',
            preferredDays: (row[headers.indexOf('preferredDays')] || row[headers.indexOf('preferred_days')] || row[3] || row[2] || '').split(/[;,]/).filter(Boolean).map(d => d.trim()),
            preferredTimes: (row[headers.indexOf('preferredTimes')] || row[headers.indexOf('preferred_times')] || row[4] || row[3] || '').split(/[;,]/).filter(Boolean).map(t => t.trim()),
            unavailableSlots: []
          };
        });
      
      console.log('✅ Uploaded faculty:', faculty);
      setFaculty(faculty);
    };
    reader.readAsText(file);
  };

  const handleRoomsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const rows = parseCSV(text);
      const headers = rows[0];
      
      const rooms: Room[] = rows.slice(1)
        .filter(row => row.length >= 2 && row[0])
        .map((row, index) => ({
          id: `room-${Date.now()}-${index}`,
          name: row[headers.indexOf('name')] || row[0] || '',
          capacity: parseInt(row[headers.indexOf('capacity')] || row[1]) || 40,
          type: row[headers.indexOf('type')] || row[2] || 'Classroom'
        }));
      
      console.log('✅ Uploaded rooms:', rooms);
      setRooms(rooms);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV Files</CardTitle>
          <CardDescription>
            Upload CSV files to quickly populate your timetable data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>
              <strong>Upload in order:</strong> Departments → Sections → Faculty → Rooms → Courses
              <br />
              <strong>Important:</strong> Note department IDs when uploading departments, then use them in sections and courses.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Departments</CardTitle>
                <CardDescription className="text-xs">
                  Columns: name, code
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="file"
                  accept=".csv"
                  ref={departmentsRef}
                  onChange={handleDepartmentsUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => departmentsRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Upload CSV
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Sections</CardTitle>
                <CardDescription className="text-xs">
                  Columns: departmentId, batch, section, studentCount
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="file"
                  accept=".csv"
                  ref={sectionsRef}
                  onChange={handleSectionsUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => sectionsRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Upload CSV
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Faculty</CardTitle>
                <CardDescription className="text-xs">
                  Columns: name, department, preferredDays, preferredTimes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="file"
                  accept=".csv"
                  ref={facultyRef}
                  onChange={handleFacultyUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => facultyRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Upload CSV
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Rooms</CardTitle>
                <CardDescription className="text-xs">
                  Columns: name, capacity, type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="file"
                  accept=".csv"
                  ref={roomsRef}
                  onChange={handleRoomsUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => roomsRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Upload CSV
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Courses</CardTitle>
                <CardDescription className="text-xs">
                  Columns: code, name, credits, facultyId, departmentId, batch, section, sessionsPerWeek
                </CardDescription>
              </CardHeader>
              <CardContent>
                <input
                  type="file"
                  accept=".csv"
                  ref={coursesRef}
                  onChange={handleCoursesUpload}
                  className="hidden"
                />
                <Button
                  onClick={() => coursesRef.current?.click()}
                  variant="outline"
                  className="w-full"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Upload CSV
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-sm">CSV Format Examples & Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs mb-1"><strong>1. Departments CSV:</strong></p>
                <code className="text-xs bg-white p-2 rounded block">
                  name,code<br />
                  Computer Science,CSE<br />
                  Electrical Engineering,EEE
                </code>
                <p className="text-xs text-gray-600 mt-1">After upload, check browser console for department IDs</p>
              </div>
              <div>
                <p className="text-xs mb-1"><strong>2. Sections CSV:</strong> (Use department code from step 1)</p>
                <code className="text-xs bg-white p-2 rounded block">
                  departmentId,batch,section,studentCount<br />
                  CSE,2022,A,45<br />
                  CSE,2022,B,42<br />
                  EEE,2023,A,38
                </code>
                <p className="text-xs text-gray-600 mt-1">departmentId should match the department code</p>
              </div>
              <div>
                <p className="text-xs mb-1"><strong>3. Faculty CSV:</strong> (use semicolons for multiple values)</p>
                <code className="text-xs bg-white p-2 rounded block">
                  name,department,preferredDays,preferredTimes<br />
                  Dr. Ahmed,Computer Science,Sunday;Monday,08:00-09:30;09:30-11:00<br />
                  Prof. Sarah,Electrical Engineering,,
                </code>
              </div>
              <div>
                <p className="text-xs mb-1"><strong>4. Rooms CSV:</strong></p>
                <code className="text-xs bg-white p-2 rounded block">
                  name,capacity,type<br />
                  Room 201,50,Classroom<br />
                  Lab 101,30,Lab
                </code>
              </div>
              <div>
                <p className="text-xs mb-1"><strong>5. Courses CSV:</strong> (Match department, batch, section exactly)</p>
                <code className="text-xs bg-white p-2 rounded block">
                  code,name,credits,facultyId,departmentId,batch,section,sessionsPerWeek<br />
                  CSE101,Programming,3,faculty-1,CSE,2022,A,2<br />
                  CSE102,Data Structures,3,faculty-1,CSE,2022,A,2
                </code>
                <p className="text-xs text-gray-600 mt-1">
                  departmentId, batch, and section must match a section from step 2
                </p>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}