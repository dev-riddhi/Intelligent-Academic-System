import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useTheme } from "@/provider/themeProvider"
import { Building, ShieldAlert, GraduationCap, Loader2, Save } from "lucide-react"

export default function Settings() {
  const [activeTab, setActiveTab] = useState("general")
  const [isSaving, setIsSaving] = useState(false)
  const { theme, setTheme } = useTheme()

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
    }, 1000)
  }

  const tabs = [
    { id: "general", label: "General", icon: Building },
    { id: "academic", label: "Academic", icon: GraduationCap },
    { id: "security", label: "Security", icon: ShieldAlert },
  ]

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1.5 text-sm">Manage system preferences and configurations</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Sidebar Tabs */}
        <div className="w-full md:w-56 shrink-0 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3.5 py-2 px-3 rounded-md text-sm font-semibold tracking-tight transition-all duration-150 cursor-pointer ${
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Settings Content Area */}
        <div className="flex-1">
          <form onSubmit={handleSave}>
            {activeTab === "general" && (
              <Card className="border border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle>Institution Profile</CardTitle>
                  <CardDescription>Update your institution's core details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Institution Name</label>
                    <Input defaultValue="Global State University" />
                    <p className="text-[11px] text-muted-foreground">
                      This name will appear on student reports and transcripts.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Contact Email</label>
                    <Input defaultValue="admin@globalstate.edu" type="email" />
                    <p className="text-[11px] text-muted-foreground">
                      Used for institutional administrative communications.
                    </p>
                  </div>

                  <Separator className="bg-border/40" />

                  <div className="space-y-2.5">
                    <label className="text-sm font-bold text-foreground">Theme Preference</label>
                    <div className="flex gap-2">
                      <Button 
                        type="button" 
                        variant={theme === "light" ? "default" : "outline"} 
                        size="sm"
                        onClick={() => setTheme("light")}
                      >
                        Light Mode
                      </Button>
                      <Button 
                        type="button" 
                        variant={theme === "dark" ? "default" : "outline"} 
                        size="sm"
                        onClick={() => setTheme("dark")}
                      >
                        Dark Mode
                      </Button>
                      <Button 
                        type="button" 
                        variant={theme === "system" ? "default" : "outline"} 
                        size="sm"
                        onClick={() => setTheme("system")}
                      >
                        System
                      </Button>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-border/40 pt-4 flex justify-end">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeTab === "academic" && (
              <Card className="border border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle>Academic Settings</CardTitle>
                  <CardDescription>Configure terms and grading systems</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Current Academic Year</label>
                    <Input defaultValue="2026-2027" />
                    <p className="text-[11px] text-muted-foreground">
                      Define the current institutional active calendar year.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Current Term</label>
                    <Input defaultValue="Fall Semester" />
                    <p className="text-[11px] text-muted-foreground">
                      Set active course term registry.
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="border-t border-border/40 pt-4 flex justify-end">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Update Academic Period
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeTab === "security" && (
              <Card className="border border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Update your credentials and account safety</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">Current Password</label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-foreground">New Password</label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                </CardContent>
                <CardFooter className="border-t border-border/40 pt-4 flex justify-end">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating Password...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Update Password
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}
