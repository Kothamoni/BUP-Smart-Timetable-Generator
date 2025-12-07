import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Section, Department } from '../types';

interface SectionManagerProps {
  sections: Section[];
  setSections: (sections: Section[]) => void;
  departments: Department[];
}

export function SectionManager({ sections, setSections, departments }: SectionManagerProps) {
  const [newSection, setNewSection] = useState({
    departmentId: '',
    batch: '',
    section: '',
    studentCount: 40
  });

  const handleAdd = () => {
    if (newSection.departmentId && newSection.batch && newSection.section) {
      const section: Section = {
        id: `section-${Date.now()}`,
        ...newSection
      };
      setSections([...sections, section]);
      setNewSection({
        departmentId: '',
        batch: '',
        section: '',
        studentCount: 40
      });
    }
  };

  const handleDelete = (id: string) => {
    setSections(sections.filter(s => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add New Section</CardTitle>
          <CardDescription>Enter batch and section details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="dept">Department</Label>
              <Select 
                value={newSection.departmentId} 
                onValueChange={(value) => setNewSection({ ...newSection, departmentId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map(dept => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="batch">Batch</Label>
              <Input
                id="batch"
                placeholder="e.g., 2022"
                value={newSection.batch}
                onChange={(e) => setNewSection({ ...newSection, batch: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="section">Section</Label>
              <Input
                id="section"
                placeholder="e.g., A"
                value={newSection.section}
                onChange={(e) => setNewSection({ ...newSection, section: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="count">Student Count</Label>
              <Input
                id="count"
                type="number"
                min="1"
                value={newSection.studentCount}
                onChange={(e) => setNewSection({ ...newSection, studentCount: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <Button 
            onClick={handleAdd} 
            className="mt-4 bg-indigo-600 hover:bg-indigo-700"
            disabled={departments.length === 0}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Section
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Section List ({sections.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {sections.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No sections added yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Department</TableHead>
                  <TableHead>Batch</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sections.map(section => {
                  const dept = departments.find(d => d.id === section.departmentId);
                  return (
                    <TableRow key={section.id}>
                      <TableCell>
                        <Badge variant="outline">{dept?.code || 'N/A'}</Badge>
                      </TableCell>
                      <TableCell>{section.batch}</TableCell>
                      <TableCell>
                        <Badge>{section.section}</Badge>
                      </TableCell>
                      <TableCell>{section.studentCount}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDelete(section.id)}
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
