import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Filter, MoreHorizontal, Edit, Trash2, Eye, UserX } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const dummyStudents = [
  { id: "STU001", name: "Alice Johnson", major: "Computer Science", year: "Junior", gpa: 3.8, status: "Active", email: "alice.j@academia.edu" },
  { id: "STU002", name: "Bob Smith", major: "Mathematics", year: "Senior", gpa: 3.5, status: "Active", email: "bob.s@academia.edu" },
  { id: "STU003", name: "Charlie Brown", major: "Physics", year: "Sophomore", gpa: 3.2, status: "Active", email: "charlie.b@academia.edu" },
  { id: "STU004", name: "Diana Prince", major: "Engineering", year: "Freshman", gpa: 4.0, status: "Active", email: "diana.p@academia.edu" },
  { id: "STU005", name: "Ethan Hunt", major: "Business", year: "Senior", gpa: 3.1, status: "Inactive", email: "ethan.h@academia.edu" },
]

export default function Students() {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredStudents = dummyStudents.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.major.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Students</h1>
          <p className="text-muted-foreground mt-1.5 text-sm">Manage and view student records</p>
        </div>
        <Button className="shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Student
        </Button>
      </div>

      <div className="bg-card text-card-foreground border border-border/60 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border/60 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
            <Input 
              placeholder="Search by name, ID or major..." 
              className="pl-9 h-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="mr-2 h-3.5 w-3.5 text-muted-foreground" /> Filter
            </Button>
          </div>
        </div>
        
        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-border/50">
                  <TableHead className="py-3 font-semibold">Student</TableHead>
                  <TableHead className="py-3 font-semibold">ID</TableHead>
                  <TableHead className="py-3 font-semibold">Major</TableHead>
                  <TableHead className="py-3 font-semibold">Year</TableHead>
                  <TableHead className="py-3 font-semibold">GPA</TableHead>
                  <TableHead className="py-3 font-semibold">Status</TableHead>
                  <TableHead className="py-3 text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id} className="border-b border-border/40 hover:bg-muted/20">
                    <TableCell className="font-medium py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-border/60">
                          <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                            {student.name.split(" ").map(n => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold">{student.name}</span>
                          <span className="text-xs text-muted-foreground mt-0.5">{student.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{student.id}</TableCell>
                    <TableCell className="text-sm">{student.major}</TableCell>
                    <TableCell className="text-sm">{student.year}</TableCell>
                    <TableCell className="text-sm font-medium">{student.gpa.toFixed(2)}</TableCell>
                    <TableCell className="text-sm">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                        student.status === 'Active' 
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                          : 'bg-muted text-muted-foreground border-border'
                      }`}>
                        {student.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right py-3.5">
                      <DropdownMenu>
                        <DropdownMenuTrigger className="h-8 w-8 hover:bg-muted/80 flex items-center justify-center rounded-md cursor-pointer outline-none transition-colors ml-auto">
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="cursor-pointer">
                            <Eye className="mr-2 h-3.5 w-3.5 text-muted-foreground" /> View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem className="cursor-pointer">
                            <Edit className="mr-2 h-3.5 w-3.5 text-muted-foreground" /> Edit Info
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                            <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="bg-muted p-4 rounded-full mb-4">
              <UserX className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <h3 className="text-lg font-bold text-foreground">No students found</h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-sm">
              We couldn't find any students matching "{searchTerm}". Try checking for spelling errors or search using a different term.
            </p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setSearchTerm("")}>
              Reset search
            </Button>
          </div>
        )}

        {/* Custom Pagination Panel */}
        <div className="p-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground font-semibold bg-muted/10">
          <div>
            Showing <span className="font-semibold text-foreground">{filteredStudents.length}</span> of <span className="font-semibold text-foreground">{dummyStudents.length}</span> students
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" className="h-8 px-3" disabled>Previous</Button>
            <Button variant="outline" size="sm" className="h-8 px-3" disabled>Next</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
