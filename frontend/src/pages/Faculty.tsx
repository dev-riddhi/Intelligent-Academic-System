import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Mail, Phone, Search, Plus, Filter, BookOpen, Users2, Award } from "lucide-react"

const dummyFaculty = [
  { id: 1, name: "Dr. Sarah Chen", department: "Computer Science", title: "Professor", email: "s.chen@academia.edu", phone: "+1 (555) 019-2831", office: "Tech Hall 402" },
  { id: 2, name: "Prof. Michael Rodriguez", department: "Mathematics", title: "Associate Professor", email: "m.rodriguez@academia.edu", phone: "+1 (555) 014-9982", office: "Euler Annex 204" },
  { id: 3, name: "Dr. Emily Watson", department: "Physics", title: "Assistant Professor", email: "e.watson@academia.edu", phone: "+1 (555) 012-4439", office: "Fermi Lab 101" },
  { id: 4, name: "Prof. James Smith", department: "Engineering", title: "Professor", email: "j.smith@academia.edu", phone: "+1 (555) 018-7711", office: "Tesla Center 309" },
  { id: 5, name: "Dr. Linda Johnson", department: "Business", title: "Associate Professor", email: "l.johnson@academia.edu", phone: "+1 (555) 015-3344", office: "Smith Hall 512" },
  { id: 6, name: "Dr. Robert Lee", department: "Computer Science", title: "Assistant Professor", email: "r.lee@academia.edu", phone: "+1 (555) 019-1122", office: "Tech Hall 408" },
]

const deptColors: Record<string, string> = {
  "Computer Science": "bg-blue-500/10 text-blue-500 border-blue-500/20",
  "Mathematics": "bg-violet-500/10 text-violet-500 border-violet-500/20",
  "Physics": "bg-amber-500/10 text-amber-500 border-amber-500/20",
  "Engineering": "bg-rose-500/10 text-rose-500 border-rose-500/20",
  "Business": "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
}

export default function Faculty() {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredFaculty = dummyFaculty.filter(member => 
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Stats calculation
  const totalFaculty = dummyFaculty.length
  const totalDepts = new Set(dummyFaculty.map(f => f.department)).size
  const totalProfs = dummyFaculty.filter(f => f.title === "Professor").length

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Faculty Directory</h1>
          <p className="text-muted-foreground mt-1.5 text-sm">Browse and contact academic staff members</p>
        </div>
        <Button className="shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Faculty
        </Button>
      </div>

      {/* Mini Stats Banner */}
      <div className="grid gap-4 grid-cols-3 max-w-2xl">
        <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg border border-border/45">
          <div className="p-2 bg-primary/10 text-primary rounded-md">
            <Users2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Total Staff</p>
            <p className="text-lg font-bold leading-none mt-0.5">{totalFaculty}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg border border-border/45">
          <div className="p-2 bg-primary/10 text-primary rounded-md">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Departments</p>
            <p className="text-lg font-bold leading-none mt-0.5">{totalDepts}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg border border-border/45">
          <div className="p-2 bg-primary/10 text-primary rounded-md">
            <Award className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Full Professors</p>
            <p className="text-lg font-bold leading-none mt-0.5">{totalProfs}</p>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
          <Input 
            placeholder="Search by name, department or title..." 
            className="pl-9 h-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" size="sm" className="h-9 w-full sm:w-auto shrink-0">
          <Filter className="mr-2 h-3.5 w-3.5 text-muted-foreground" /> Advanced Filters
        </Button>
      </div>

      {/* Cards Grid */}
      {filteredFaculty.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFaculty.map((member) => (
            <Card key={member.id} className="shadow-sm hover:shadow-md transition-all duration-200 group border border-border/60">
              <CardHeader className="flex flex-row items-center gap-4 pb-4">
                <Avatar className="h-14 w-14 border border-border shadow-sm">
                  <AvatarFallback className="bg-primary/5 text-primary text-base font-bold">
                    {member.name.split(" ").filter(n => !n.includes(".")).map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <h3 className="font-bold text-base leading-tight text-foreground group-hover:text-primary transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{member.title}</p>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className={`text-xs font-semibold px-2.5 py-1 rounded-md border w-fit ${deptColors[member.department] || "bg-muted text-muted-foreground"}`}>
                  {member.department}
                </div>
                
                <div className="space-y-2 pt-2 border-t border-border/40 text-xs text-muted-foreground font-medium">
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-muted-foreground/60" />
                    <a href={`mailto:${member.email}`} className="text-foreground hover:underline">{member.email}</a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-muted-foreground/60" />
                    <span className="text-foreground">{member.phone}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <BookOpen className="h-4 w-4 text-muted-foreground/60" />
                    <span className="text-foreground">Office: <span className="font-semibold">{member.office}</span></span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border border-dashed border-border/80 rounded-xl bg-card">
          <p className="text-sm text-muted-foreground">No faculty members match your filters.</p>
          <Button size="sm" variant="link" className="mt-2" onClick={() => setSearchTerm("")}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}
