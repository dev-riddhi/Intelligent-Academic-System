import { useState } from "react"
import { Outlet, useNavigate, useLocation } from "react-router-dom"
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  GraduationCap, 
  CalendarCheck,
  Sun,
  Moon,
  LogOut,
  User,
  Bell,
  Search,
  Tv,
  CreditCard,
  Bookmark,
  BarChart2,
  Menu,
  X,
  Sparkles
} from "lucide-react"

import { useTheme } from "@/provider/themeProvider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface MenuItem {
  title: string
  icon: React.ComponentType<any>
  url: string
  disabled?: boolean
  badge?: string
}

const menuItems: MenuItem[] = [
  { title: "Home", icon: LayoutDashboard, url: "/" },
  { title: "Students", icon: GraduationCap, url: "/students" },
  { title: "Teachers", icon: Users, url: "/faculty" },
  { title: "Courses", icon: BookOpen, url: "/courses" },
  { title: "Live Class", icon: Tv, url: "#", badge: "Live", disabled: true },
  { title: "Attendance", icon: CalendarCheck, url: "/attendance" },
  { title: "Payments", icon: CreditCard, url: "#", disabled: true },
  { title: "Library", icon: Bookmark, url: "#", disabled: true },
  { title: "Reports", icon: BarChart2, url: "#", disabled: true },
]

export default function DashboardLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, setTheme } = useTheme()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Generate breadcrumb items
  const pathSegments = location.pathname.split("/").filter(Boolean)
  const breadcrumbs = [
    { title: "Home", url: "/" },
    ...pathSegments.map((segment, index) => {
      const url = `/${pathSegments.slice(0, index + 1).join("/")}`
      return {
        title: segment.charAt(0).toUpperCase() + segment.slice(1),
        url,
      }
    }),
  ]

  const handleMenuClick = (item: MenuItem) => {
    if (item.disabled) return
    navigate(item.url)
    setIsMobileMenuOpen(false)
  }

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 transition-colors duration-300">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-4 py-6 border-b border-[#F1EFF7] dark:border-slate-800">
        <div className="bg-[#5D5FEF] text-white p-2 rounded-xl flex items-center justify-center shadow-md shadow-[#5d5fef]/30">
          <BookOpen className="h-5 w-5" />
        </div>
        <span className="text-xl font-bold tracking-tight text-[#1A1C20] dark:text-white">SkillSet</span>
      </div>

      {/* Menu List */}
      <nav className="flex-1 mt-6 px-3 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.url
          return (
            <div
              key={item.title}
              onClick={() => handleMenuClick(item)}
              className={`flex items-center justify-between py-2.5 px-4 rounded-xl cursor-pointer transition-all duration-200 relative group ${
                item.disabled 
                  ? "opacity-60 hover:opacity-80" 
                  : ""
              } ${
                isActive 
                  ? "text-[#5D5FEF] dark:text-[#8F94FB] font-semibold bg-[#F5F3FF] dark:bg-slate-800/50" 
                  : "text-[#5A607F] dark:text-slate-400 hover:bg-[#FAF9FF] dark:hover:bg-slate-800/30 hover:text-[#5D5FEF] dark:hover:text-[#8F94FB]"
              }`}
            >
              {/* Active Indicator Line */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[#5D5FEF] dark:bg-[#8F94FB] rounded-r-md" />
              )}
              <div className="flex items-center gap-3.5">
                <item.icon className={`h-[18px] w-[18px] transition-colors ${isActive ? "text-[#5D5FEF] dark:text-[#8F94FB]" : "text-[#A0A3BD] group-hover:text-[#5D5FEF] dark:group-hover:text-[#8F94FB]"}`} />
                <span className="text-sm font-medium">{item.title}</span>
              </div>
              {item.badge && (
                <span className="bg-[#FFF0F0] text-[#FF4D4D] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#FFE1E1]">
                  {item.badge}
                </span>
              )}
            </div>
          )
        })}
      </nav>

      {/* Upgrade Promotion Card */}
      <div className="p-4 mt-auto">
        <div className="bg-gradient-to-br from-[#F5F3FF] to-[#FAF9FF] dark:from-slate-800/40 dark:to-slate-900/60 border border-[#ECE9F9] dark:border-slate-800 rounded-2xl p-4 flex flex-col items-center text-center gap-3">
          <div className="bg-[#EEEBFF] dark:bg-slate-800 p-2 rounded-xl text-[#5D5FEF] dark:text-[#8F94FB]">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#1A1C20] dark:text-white">Upgrade to Pro</h4>
            <p className="text-[10px] text-[#82869E] dark:text-slate-400 mt-1">For more facilities and options</p>
          </div>
          <button className="bg-gradient-to-r from-[#5D5FEF] to-[#7B7DF3] text-white rounded-xl py-2 px-4 w-full text-xs font-semibold shadow-md shadow-[#5D5FEF]/20 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer">
            Upgrade
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#ECE8FC] via-[#F4EBFB] to-[#FDF0F6] dark:from-[#0B0F19] dark:via-[#131525] dark:to-[#1C142C] flex items-center justify-center p-0 md:p-6 lg:p-8 font-sans transition-colors duration-300">
      <div className="w-full max-w-[1440px] h-full md:h-[90vh] min-h-[600px] bg-white dark:bg-slate-900 rounded-none md:rounded-[2.5rem] border border-white/50 dark:border-slate-800/60 shadow-2xl flex overflow-hidden relative">
        
        {/* Desktop Sidebar (Left Column) */}
        <aside className="w-64 hidden md:block border-r border-[#F1EFF7] dark:border-slate-800 shrink-0">
          {renderSidebarContent()}
        </aside>

        {/* Mobile Sidebar Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
            <div className="relative w-64 h-full bg-white dark:bg-slate-900 shadow-xl slide-in-from-left duration-200">
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#FAF9FF] dark:bg-slate-800 border border-[#EEECF6] dark:border-slate-700 text-[#5A607F]"
              >
                <X className="h-4 w-4" />
              </button>
              {renderSidebarContent()}
            </div>
          </div>
        )}

        {/* Main Content Pane (Right Column) */}
        <div className="flex-1 flex flex-col h-full bg-[#FAF9FF] dark:bg-slate-950 overflow-hidden">
          
          {/* Top Header */}
          <header className="flex h-20 items-center justify-between px-6 md:px-8 shrink-0 bg-transparent">
            {/* Left Header - Search / Menu trigger */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-xl bg-white dark:bg-slate-800 border border-[#EEECF6] dark:border-slate-700 text-[#5A607F] dark:text-slate-300 shadow-sm"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Header Search bar */}
              <div className="relative hidden sm:block w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A0A3BD]" />
                <input 
                  type="search" 
                  placeholder="Search..." 
                  className="w-full h-11 rounded-xl border border-[#EEECF6] dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 text-xs text-[#1A1C20] dark:text-white placeholder-[#A0A3BD] focus:outline-none focus:ring-2 focus:ring-[#5D5FEF]/20 focus:border-[#5D5FEF] shadow-sm transition-all"
                />
              </div>
            </div>

            {/* Right Header - Controls & User Profile */}
            <div className="flex items-center gap-4">
              {/* "Live" Indicator Badge */}
              <div className="flex items-center gap-1.5 bg-[#FFF0F0] dark:bg-red-950/30 text-[#FF4D4D] dark:text-red-400 text-[11px] font-bold px-3 py-1.5 rounded-full border border-[#FFE1E1] dark:border-red-900/30">
                <span className="h-2 w-2 rounded-full bg-[#FF4D4D] animate-pulse" />
                <span>Live</span>
              </div>

              {/* Theme Toggle */}
              <button 
                className="h-10 w-10 text-[#5A607F] dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-[#FAF9FF] dark:hover:bg-slate-700/50 rounded-xl border border-[#EEECF6] dark:border-slate-700 flex items-center justify-center shadow-sm transition-all cursor-pointer"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
              </button>

              {/* Notifications */}
              <button className="h-10 w-10 text-[#5A607F] dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-[#FAF9FF] dark:hover:bg-slate-700/50 rounded-xl border border-[#EEECF6] dark:border-slate-700 flex items-center justify-center relative shadow-sm transition-all cursor-pointer">
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full bg-[#FF4D4D]" />
              </button>

              {/* Divider */}
              <div className="h-6 w-px bg-[#EBEAED] dark:bg-slate-800" />

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className="relative h-10 w-10 rounded-full cursor-pointer outline-none hover:opacity-90 transition-opacity">
                  <Avatar className="h-10 w-10 border border-[#EEECF6] dark:border-slate-700 shadow-sm">
                    <AvatarFallback className="bg-gradient-to-br from-[#5D5FEF] to-[#7B7DF3] text-white text-xs font-bold">IU</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-52 mt-2" align="end">
                  <DropdownMenuLabel className="font-normal p-2">
                    <div className="flex flex-col space-y-0.5">
                      <p className="text-xs font-bold leading-none text-[#1A1C20] dark:text-white">Irham Shidiq</p>
                      <p className="text-[10px] leading-none text-muted-foreground mt-0.5">irham.shidiq@academia.edu</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/settings")} className="text-xs p-2 cursor-pointer">
                    <User className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/login")} className="text-xs p-2 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                    <LogOut className="mr-2 h-3.5 w-3.5" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Page Body Wrapper (Scrollable) */}
          <div className="flex-1 overflow-y-auto px-6 md:px-8 pb-8">
            {/* Render subpages */}
            <div className="w-full transition-colors duration-300">
              <Outlet />
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
