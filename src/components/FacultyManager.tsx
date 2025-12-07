import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Checkbox } from './ui/checkbox';
import { Badge } from './ui/badge';
import { Faculty, DAYS, TIME_SLOTS } from '../types';

interface FacultyManagerProps {
  faculty: Faculty[];
  setFaculty: (faculty: Faculty[]) => void;
}

export function FacultyManager({ faculty, setFaculty }: FacultyManagerProps) {
  const [newFaculty, setNewFaculty] = useState({
    name: '',
    department: '',
    preferredDays: [] as string[],
    preferredTimes: [] as string[]
  });

  const handleAdd = () => {
    if (newFaculty.name && newFaculty.department) {
      const facultyMember: Faculty = {
        id: `faculty-${Date.now()}`,
        ...newFaculty,
        unavailableSlots: []
      };
      setFaculty([...faculty, facultyMember]);
      setNewFaculty({
        name: '',
        department: '',
        preferredDays: [],
        preferredTimes: []
      });
    }
  };

  const handleDelete = (id: string) => {
    setFaculty(faculty.filter(f => f.id !== id));
  };

  const toggleDay = (day: string) => {
    setNewFaculty({
      ...newFaculty,
      preferredDays: newFaculty.preferredDays.includes(day)
        ? newFaculty.preferredDays.filter(d => d !== day)
        : [...newFaculty.preferredDays, day]
    });
  };

  const toggleTime = (time: string) => {
    setNewFaculty({
      ...newFaculty,
      preferredTimes: newFaculty.preferredTimes.includes(time)
        ? newFaculty.preferredTimes.filter(t => t !== time)
        : [...newFaculty.preferredTimes, time]
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Faculty</CardTitle>
          <CardDescription>Enter faculty details and preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fname">Faculty Name</Label>
                <Input
                  id="fname"
                  placeholder="e.g., Dr. Ahmed Rahman"
                  value={newFaculty.name}
                  onChange={(e) => setNewFaculty({ ...newFaculty, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="dept">Department</Label>
                <Input
                  id="dept"
                  placeholder="e.g., Computer Science"
                  value={newFaculty.department}
                  onChange={(e) => setNewFaculty({ ...newFaculty, department: e.target.value })}
                />
              </div>
            </div>
            
            <div>
              <Label>Preferred Days</Label>
              <div className="flex flex-wrap gap-3 mt-2">
                {DAYS.map(day => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      id={`day-${day}`}
                      checked={newFaculty.preferredDays.includes(day)}
                      onCheckedChange={() => toggleDay(day)}
                    />
                    <label htmlFor={`day-${day}`} className="text-sm">
                      {day}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Preferred Time Slots</Label>
              <div className="flex flex-wrap gap-3 mt-2">
                {TIME_SLOTS.slice(0, 4).map(time => (
                  <div key={time} className="flex items-center space-x-2">
                    <Checkbox
                      id={`time-${time}`}
                      checked={newFaculty.preferredTimes.includes(time)}
                      onCheckedChange={() => toggleTime(time)}
                    />
                    <label htmlFor={`time-${time}`} className="text-sm">
                      {time}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <Button onClick={handleAdd} className="mt-4 bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Faculty
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Faculty List ({faculty.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {faculty.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No faculty added yet. Add your first faculty member above.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Preferred Days</TableHead>
                  <TableHead>Preferred Times</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {faculty.map(f => (
                  <TableRow key={f.id}>
                    <TableCell>{f.name}</TableCell>
                    <TableCell>{f.department}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {f.preferredDays.length > 0 ? (
                          f.preferredDays.map(day => (
                            <Badge key={day} variant="secondary">{day.slice(0, 3)}</Badge>
                          ))
                        ) : (
                          <span className="text-gray-400 text-sm">No preference</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {f.preferredTimes.length > 0 ? (
                          f.preferredTimes.map(time => (
                            <Badge key={time} variant="outline">{time}</Badge>
                          ))
                        ) : (
                          <span className="text-gray-400 text-sm">No preference</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDelete(f.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
