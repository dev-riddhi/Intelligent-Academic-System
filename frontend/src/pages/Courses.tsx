import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Users, BookOpen, Search, Plus, GraduationCap, ChevronRight } from "lucide-react"

const dummyCourses = [
  { id: "CS101", title: "Introduction to Computer Science", department: "Computer Science", credits: 3, students: 120, maxCapacity: 150, status: "Active", instructor: "Dr. Sarah Chen" },
  { id: "MATH201", title: "Calculus II", department: "Mathematics", credits: 4, students: 85, maxCapacity: 100, status: "Active", instructor: "Prof. Michael Rodriguez" },
  { id: "PHYS101", title: "General Physics I", department: "Physics", credits: 4, students: 150, maxCapacity: 150, status: "Active", instructor: "Dr. Emily Watson" },
  { id: "ENG102", title: "English Composition", department: "Humanities", credits: 3, students: 200, maxCapacity: 200, status: "Active", instructor: "Prof. Clara Oswald" },
  { id: "BUS301", title: "Principles of Management", department: "Business", credits: 3, students: 0, maxCapacity: 60, status: "Upcoming", instructor: "Dr. Linda Johnson" },
  { id: "CS405", title: "Artificial Intelligence", department: "Computer Science", credits: 4, students: 45, maxCapacity: 50, status: "Active", instructor: "Dr. Robert Lee" },
]

export default function Courses() {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredCourses = dummyCourses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.department.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Courses</h1>
          <p className="text-muted-foreground mt-1.5 text-sm">Manage academic curriculum and course offerings</p>
        </div>
        <Button className="shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Create Course
        </Button>
      </div>

      {/* Course search */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
        <Input 
          placeholder="Search by course title, code or department..." 
          className="pl-9 h-9"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => {
            const enrollmentPercentage = (course.students / course.maxCapacity) * 100
            const isFull = course.students >= course.maxCapacity

            return (
              <Card key={course.id} className="flex flex-col hover:shadow-md transition-all duration-200 border border-border/60 group">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="bg-muted/50 text-muted-foreground border-border text-xs font-semibold">
                      {course.id}
                    </Badge>
                    <Badge className={
                      course.status === 'Active' 
                        ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/15 border-transparent' 
                        : 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/15 border-transparent'
                    }>
                      {course.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors line-clamp-1">
                    {course.title}
                  </CardTitle>
                  <CardDescription className="text-xs font-medium text-muted-foreground/80">
                    {course.department}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <div className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-muted-foreground/60" />
                    <span>Instructor: <span className="text-foreground">{course.instructor}</span></span>
                  </div>

                  <div className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-muted-foreground/60" />
                      <span>{course.credits} Credits</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground/60" />
                      <span>{course.students} / {course.maxCapacity} Enrolled</span>
                    </div>
                  </div>

                  {/* Enrollment Progress Bar */}
                  <div className="space-y-1.5 pt-2">
                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground">
                      <span>Capacity</span>
                      <span className={isFull ? "text-amber-500" : ""}>
                        {isFull ? "Full" : `${Math.round(enrollmentPercentage)}%`}
                      </span>
                    </div>
                    <div className="w-full bg-muted h-2 rounded-full overflow-hidden border border-border/20">
                      <div 
                        className={`h-full transition-all duration-300 rounded-full ${
                          isFull ? 'bg-amber-500' : 'bg-primary'
                        }`} 
                        style={{ width: `${Math.min(enrollmentPercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-border/40 pt-4 mt-auto">
                  <Button variant="outline" className="w-full text-xs font-semibold justify-between">
                    <span>View Curriculum Details</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-border/80 rounded-xl bg-card">
          <p className="text-sm text-muted-foreground">No courses found matching your query.</p>
          <Button size="sm" variant="link" className="mt-2" onClick={() => setSearchTerm("")}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}
