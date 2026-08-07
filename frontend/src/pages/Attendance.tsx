import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { CalendarCheck, Check, X, Clock, Calendar, Award } from "lucide-react"

const initialStudents = [
  { id: "STU001", name: "Alice Johnson", status: "Present" },
  { id: "STU002", name: "Bob Smith", status: "Absent" },
  { id: "STU003", name: "Charlie Brown", status: "Present" },
  { id: "STU004", name: "Diana Prince", status: "Late" },
  { id: "STU005", name: "Ethan Hunt", status: "Present" },
]

export default function Attendance() {
  const [course, setCourse] = useState("CS101")
  const [date, setDate] = useState("2026-07-19")
  const [students, setStudents] = useState(initialStudents)

  const updateStatus = (id: string, newStatus: string) => {
    setStudents(prev => 
      prev.map(s => s.id === id ? { ...s, status: newStatus } : s)
    )
  }

  // Count summaries
  const total = students.length
  const present = students.filter(s => s.status === "Present").length
  const absent = students.filter(s => s.status === "Absent").length
  const late = students.filter(s => s.status === "Late").length
  const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Attendance</h1>
          <p className="text-muted-foreground mt-1.5 text-sm">Track and manage student attendance</p>
        </div>
        <Button className="shadow-sm">
          <CalendarCheck className="mr-2 h-4 w-4" /> Save Records
        </Button>
      </div>

      {/* Spacing / Attendance Stats Row */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border border-border/60 shadow-sm p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Attendance Rate</p>
            <p className="text-2xl font-extrabold mt-1">{attendanceRate}%</p>
          </div>
          <div className="p-2.5 bg-primary/10 text-primary rounded-lg">
            <Award className="h-5 w-5" />
          </div>
        </Card>
        <Card className="border border-border/60 shadow-sm p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Present</p>
            <p className="text-2xl font-extrabold text-emerald-500 mt-1">{present}</p>
          </div>
          <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-lg">
            <Check className="h-5 w-5" />
          </div>
        </Card>
        <Card className="border border-border/60 shadow-sm p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Absent</p>
            <p className="text-2xl font-extrabold text-destructive mt-1">{absent}</p>
          </div>
          <div className="p-2.5 bg-destructive/10 text-destructive rounded-lg">
            <X className="h-5 w-5" />
          </div>
        </Card>
        <Card className="border border-border/60 shadow-sm p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Late</p>
            <p className="text-2xl font-extrabold text-amber-500 mt-1">{late}</p>
          </div>
          <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-lg">
            <Clock className="h-5 w-5" />
          </div>
        </Card>
      </div>

      <div className="bg-card text-card-foreground border border-border/60 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border/60 flex flex-col md:flex-row gap-4 items-end bg-muted/20">
          <div className="space-y-1.5 flex-1 min-w-[200px]">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Course</label>
            <Select value={course} onValueChange={(val) => setCourse(val || "")}>
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Select course" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CS101">CS101 - Intro to Computer Science</SelectItem>
                <SelectItem value="MATH201">MATH201 - Calculus II</SelectItem>
                <SelectItem value="PHYS101">PHYS101 - General Physics I</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 flex-1 min-w-[200px]">
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Date</label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-2 text-xs ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
            />
          </div>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" /> Load Register
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b border-border/50">
                <TableHead className="w-[120px] py-3 font-semibold">ID</TableHead>
                <TableHead className="py-3 font-semibold">Student Name</TableHead>
                <TableHead className="text-center py-3 font-semibold">Status</TableHead>
                <TableHead className="text-right py-3 font-semibold">Mark Attendance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id} className="border-b border-border/40 hover:bg-muted/10 transition-colors">
                  <TableCell className="font-semibold text-muted-foreground text-sm py-3.5">{student.id}</TableCell>
                  <TableCell className="font-bold text-foreground text-sm py-3.5">{student.name}</TableCell>
                  <TableCell className="text-center py-3.5">
                    {student.status === 'Present' && (
                      <Badge className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/10 shadow-none">
                        Present
                      </Badge>
                    )}
                    {student.status === 'Absent' && (
                      <Badge className="bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/10 shadow-none">
                        Absent
                      </Badge>
                    )}
                    {student.status === 'Late' && (
                      <Badge className="bg-amber-500/10 text-amber-500 border border-amber-500/20 hover:bg-amber-500/10 shadow-none">
                        Late
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right py-3.5">
                    <div className="flex justify-end gap-1.5">
                      <Button 
                        variant={student.status === 'Present' ? 'default' : 'outline'} 
                        size="icon" 
                        className={`h-8 w-8 rounded-md transition-all duration-200 ${
                          student.status === 'Present' 
                            ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm' 
                            : 'text-emerald-500 hover:text-emerald-600 border-emerald-200/50 hover:bg-emerald-500/10'
                        }`}
                        onClick={() => updateStatus(student.id, "Present")}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant={student.status === 'Late' ? 'default' : 'outline'} 
                        size="icon" 
                        className={`h-8 w-8 rounded-md transition-all duration-200 ${
                          student.status === 'Late' 
                            ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-sm' 
                            : 'text-amber-500 hover:text-amber-600 border-amber-200/50 hover:bg-amber-500/10'
                        }`}
                        onClick={() => updateStatus(student.id, "Late")}
                      >
                        <Clock className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant={student.status === 'Absent' ? 'default' : 'outline'} 
                        size="icon" 
                        className={`h-8 w-8 rounded-md transition-all duration-200 ${
                          student.status === 'Absent' 
                            ? 'bg-destructive text-white hover:bg-destructive/90 shadow-sm' 
                            : 'text-destructive hover:text-destructive border-red-200/50 hover:bg-destructive/10'
                        }`}
                        onClick={() => updateStatus(student.id, "Absent")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
