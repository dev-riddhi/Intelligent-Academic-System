import { useState } from "react"
import { 
  TrendingUp, 
  Sparkles, 
  Heart, 
  ChevronRight, 
  BookOpen, 
  Trophy, 
  Layers, 
  Compass, 
  Zap, 
  Smile,
  Star,
  Activity,
  ArrowRight
} from "lucide-react"

// A nice Switch component for the toggles
function Switch({ checked, onChange }: { checked: boolean, onChange: (val: boolean) => void }) {
  return (
    <button 
      onClick={() => onChange(!checked)}
      className={`w-9 h-5 rounded-full relative transition-colors duration-200 cursor-pointer focus:outline-none ${
        checked ? "bg-[#5D5FEF]" : "bg-slate-200 dark:bg-slate-700"
      }`}
    >
      <div 
        className={`w-3.5 h-3.5 bg-white rounded-full absolute top-0.8 transition-all duration-200 ${
          checked ? "right-1" : "left-1"
        }`} 
      />
    </button>
  )
}

export default function Dashboard() {
  const [achievementToggle, setAchievementToggle] = useState(true)
  const [favorites, setFavorites] = useState<Record<string, boolean>>({})

  const toggleFavorite = (id: string) => {
    setFavorites(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const popularBooks = [
    {
      id: "pop-1",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#E2F0FF",
      colorTo: "#C8E1FF",
      svgType: "stacked"
    },
    {
      id: "pop-2",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#FFEFE3",
      colorTo: "#FFDFC8",
      svgType: "open"
    },
    {
      id: "pop-3",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#EAF9F2",
      colorTo: "#C3EDDA",
      svgType: "clock"
    },
    {
      id: "pop-4",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#FFF0F5",
      colorTo: "#FFD5E5",
      svgType: "folder"
    }
  ]

  const ongoingBooks = [
    {
      id: "ong-1",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#F3E8FF",
      colorTo: "#D8B4FE",
      svgType: "stack-purple"
    },
    {
      id: "ong-2",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#E0F2FE",
      colorTo: "#7DD3FC",
      svgType: "planet"
    },
    {
      id: "ong-3",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#FEF3C7",
      colorTo: "#FCD34D",
      svgType: "ruler"
    },
    {
      id: "ong-4",
      title: "The book is an essent...",
      desc: "This is just a general exampl...",
      colorFrom: "#DBEAFE",
      colorTo: "#93C5FD",
      svgType: "computer"
    }
  ]

  const achievements = [
    {
      id: "ach-1",
      name: "Sophia Martinez",
      avatar: "SM",
      avatarBg: "bg-orange-100 text-orange-500",
      progress: 82,
      timeLeft: "17 hours left"
    },
    {
      id: "ach-2",
      name: "Lucas Davies",
      avatar: "LD",
      avatarBg: "bg-blue-100 text-blue-500",
      progress: 50,
      timeLeft: "12 hours left"
    }
  ]

  const bestSales = [
    { id: "sale-1", title: "Grow green", rating: 4.8, bg: "bg-[#EAF9F2] text-[#22C55E]", icon: Layers },
    { id: "sale-2", title: "Raise a plant", rating: 4.2, bg: "bg-[#F3E8FF] text-[#A855F7]", icon: Compass },
    { id: "sale-3", title: "One question", rating: 4.5, bg: "bg-[#E0F2FE] text-[#0EA5E9]", icon: BookOpen },
    { id: "sale-4", title: "Unplug day", rating: 4.9, bg: "bg-[#FFEFE3] text-[#F97316]", icon: Zap },
    { id: "sale-5", title: "Best year", rating: 3.8, bg: "bg-[#FEF3C7] text-[#EAB308]", icon: Smile }
  ]

  const renderSVGIllustration = (type: string) => {
    switch (type) {
      case "stacked":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="38" width="40" height="12" rx="2" fill="#5D5FEF" />
            <rect x="12" y="44" width="40" height="4" fill="#EBEAED" />
            <rect x="14" y="26" width="36" height="10" rx="2" fill="#38BDF8" />
            <rect x="14" y="31" width="36" height="3" fill="#EBEAED" />
            <rect x="18" y="16" width="28" height="8" rx="2" fill="#FB923C" />
            <rect x="18" y="20" width="28" height="2" fill="#EBEAED" />
          </svg>
        )
      case "open":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 46C32 46 22 40 10 40V16C22 16 32 22 32 22C32 22 42 16 54 16V40C42 40 32 46 32 46Z" fill="#F87171" stroke="#EF4444" strokeWidth="2" strokeLinejoin="round" />
            <path d="M32 22V46" stroke="#EF4444" strokeWidth="2" />
            <path d="M16 22H26M16 28H26M16 34H22M38 22H48M38 28H48M38 34H44" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )
      case "clock":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="20" width="40" height="32" rx="4" fill="#34D399" />
            <path d="M12 28H52" stroke="#10B981" strokeWidth="2" />
            <circle cx="32" cy="38" r="8" fill="white" stroke="#10B981" strokeWidth="2" />
            <path d="M32 34V38H35" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )
      case "folder":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 16C8 13.7909 9.79086 12 12 12H24L28 18H52C54.2091 18 56 19.7909 56 22V48C56 50.2091 54.2091 52 52 52H12C9.79086 52 8 50.2091 8 48V16Z" fill="#F472B6" />
            <rect x="16" y="24" width="32" height="20" rx="2" fill="white" opacity="0.8" />
            <line x1="20" y1="30" x2="36" y2="30" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="20" y1="36" x2="44" y2="36" stroke="#EC4899" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )
      case "stack-purple":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="16" width="10" height="36" rx="2" fill="#A78BFA" transform="rotate(-15 12 16)" />
            <rect x="28" y="14" width="10" height="36" rx="2" fill="#818CF8" />
            <rect x="42" y="18" width="10" height="36" rx="2" fill="#F472B6" transform="rotate(10 42 18)" />
          </svg>
        )
      case "planet":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="14" fill="#60A5FA" />
            <ellipse cx="32" cy="32" rx="22" ry="4" fill="none" stroke="#93C5FD" strokeWidth="3" transform="rotate(-20 32 32)" />
            <circle cx="20" cy="20" r="3" fill="#FCD34D" />
            <circle cx="48" cy="44" r="2" fill="#FCA5A5" />
          </svg>
        )
      case "ruler":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="14" y="24" width="36" height="16" rx="2" fill="#FBBF24" />
            <line x1="20" y1="24" x2="20" y2="28" stroke="#D97706" strokeWidth="2" />
            <line x1="26" y1="24" x2="26" y2="30" stroke="#D97706" strokeWidth="2" />
            <line x1="32" y1="24" x2="32" y2="28" stroke="#D97706" strokeWidth="2" />
            <line x1="38" y1="24" x2="38" y2="30" stroke="#D97706" strokeWidth="2" />
            <line x1="44" y1="24" x2="44" y2="28" stroke="#D97706" strokeWidth="2" />
          </svg>
        )
      case "computer":
        return (
          <svg className="w-16 h-16 drop-shadow-md" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="12" y="14" width="40" height="26" rx="3" fill="#93C5FD" stroke="#2563EB" strokeWidth="2" />
            <rect x="16" y="18" width="32" height="18" fill="white" />
            <path d="M22 40L16 48H48L42 40Z" fill="#3B82F6" />
            <rect x="20" y="48" width="24" height="3" fill="#1D4ED8" />
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 2-Column Responsive Dashboard Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Greeting, Popular and Ongoing Books (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Greeting Banner */}
          <div className="bg-gradient-to-r from-[#7B7DF3] via-[#8587F6] to-[#A5A6F6] rounded-[2rem] p-6 text-white relative overflow-hidden shadow-lg flex flex-col md:flex-row justify-between items-center gap-6 min-h-[160px]">
            {/* Banner Left Clay Illustration */}
            <div className="hidden md:block shrink-0">
              <svg className="w-24 h-24 filter drop-shadow-lg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* A cute desk display of stack of books with glasses */}
                <rect x="20" y="65" width="60" height="12" rx="3" fill="#FFF" fillOpacity="0.8" />
                <rect x="25" y="48" width="50" height="15" rx="3" fill="#FFDFC8" />
                <rect x="30" y="32" width="40" height="14" rx="3" fill="#C8E1FF" />
                {/* Glasses */}
                <circle cx="42" cy="22" r="8" stroke="#FFE3A8" strokeWidth="3" fill="none" />
                <circle cx="58" cy="22" r="8" stroke="#FFE3A8" strokeWidth="3" fill="none" />
                <line x1="50" y1="22" x2="50" y2="22" stroke="#FFE3A8" strokeWidth="3" />
              </svg>
            </div>

            {/* Banner Middle Text */}
            <div className="flex-1 text-center md:text-left space-y-3 z-10">
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">Hi, Irham Muhammad Shidiq</h2>
              <p className="text-xs text-white/80 leading-relaxed max-w-sm">
                The library serves as a welcoming home for knowledge seekers and avid readers alike.
              </p>
              <button className="border border-white/40 text-white rounded-xl py-1.5 px-6 text-xs font-semibold hover:bg-white/10 active:scale-[0.98] transition-all bg-transparent cursor-pointer shadow-sm">
                Learn more
              </button>
            </div>

            {/* Banner Right Bookshelf Illustration */}
            <div className="hidden lg:block shrink-0">
              <svg className="w-28 h-28 filter drop-shadow-lg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Bookshelf structure */}
                <rect x="15" y="85" width="90" height="6" fill="#F87171" rx="2" />
                <rect x="25" y="25" width="70" height="6" fill="#F87171" rx="2" />
                {/* Books bottom shelf */}
                <rect x="30" y="50" width="10" height="35" fill="#34D399" rx="1" />
                <rect x="42" y="45" width="12" height="40" fill="#60A5FA" rx="1" />
                <rect x="56" y="55" width="10" height="30" fill="#FB923C" rx="1" />
                <rect x="68" y="40" width="8" height="45" fill="#A78BFA" rx="1" transform="rotate(10 68 40)" />
                {/* Plant top shelf */}
                <circle cx="60" cy="18" r="7" fill="#FBBF24" />
                <path d="M55 12C55 12 48 5 54 2C60 -1 59 10 59 10" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
                <path d="M65 12C65 12 72 5 66 2C60 -1 61 10 61 10" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* Popular Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#1A1C20] dark:text-white">Popular</h3>
              <div className="flex items-center gap-1 text-[11px] text-[#A0A3BD] hover:text-[#5D5FEF] transition-colors cursor-pointer font-semibold">
                <span>VIEW ALL</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
            {/* Book Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {popularBooks.map(book => (
                <div key={book.id} className="bg-white dark:bg-slate-900 border border-[#F1EFF7] dark:border-slate-800 rounded-2xl p-3 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all duration-200">
                  {/* Book Image Container */}
                  <div 
                    style={{ background: `linear-gradient(135deg, ${book.colorFrom}, ${book.colorTo})` }}
                    className="aspect-square rounded-xl flex items-center justify-center relative overflow-hidden group/img"
                  >
                    {renderSVGIllustration(book.svgType)}
                    {/* Favorite Heart Button */}
                    <button 
                      onClick={() => toggleFavorite(book.id)}
                      className="absolute bottom-2.5 right-2.5 h-6.5 w-6.5 rounded-full bg-white/90 flex items-center justify-center text-slate-500 hover:text-red-500 active:scale-90 transition-all shadow-sm cursor-pointer"
                    >
                      <Heart className={`h-3.5 w-3.5 ${favorites[book.id] ? "fill-red-500 stroke-red-500 text-red-500" : "text-slate-400"}`} />
                    </button>
                  </div>
                  {/* Book Text */}
                  <div className="space-y-0.5">
                    <h4 className="text-[12px] font-bold text-[#1A1C20] dark:text-white truncate">{book.title}</h4>
                    <p className="text-[10px] text-[#A0A3BD] dark:text-slate-400 truncate">{book.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ongoing Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#1A1C20] dark:text-white">Ongoing</h3>
              <div className="flex items-center gap-1 text-[11px] text-[#A0A3BD] hover:text-[#5D5FEF] transition-colors cursor-pointer font-semibold">
                <span>VIEW ALL</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
            {/* Book Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {ongoingBooks.map(book => (
                <div key={book.id} className="bg-white dark:bg-slate-900 border border-[#F1EFF7] dark:border-slate-800 rounded-2xl p-3 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all duration-200">
                  {/* Book Image Container */}
                  <div 
                    style={{ background: `linear-gradient(135deg, ${book.colorFrom}, ${book.colorTo})` }}
                    className="aspect-square rounded-xl flex items-center justify-center relative overflow-hidden"
                  >
                    {renderSVGIllustration(book.svgType)}
                    {/* Favorite Heart Button */}
                    <button 
                      onClick={() => toggleFavorite(book.id)}
                      className="absolute bottom-2.5 right-2.5 h-6.5 w-6.5 rounded-full bg-white/90 flex items-center justify-center text-slate-500 hover:text-red-500 active:scale-90 transition-all shadow-sm cursor-pointer"
                    >
                      <Heart className={`h-3.5 w-3.5 ${favorites[book.id] ? "fill-red-500 stroke-red-500 text-red-500" : "text-slate-400"}`} />
                    </button>
                  </div>
                  {/* Book Text */}
                  <div className="space-y-0.5">
                    <h4 className="text-[12px] font-bold text-[#1A1C20] dark:text-white truncate">{book.title}</h4>
                    <p className="text-[10px] text-[#A0A3BD] dark:text-slate-400 truncate">{book.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Achievements and Best Sellers/Top Courses (Span 1) */}
        <div className="space-y-6">
          
          {/* Unlocks Achievement Card */}
          <div className="bg-white dark:bg-slate-900 border border-[#F1EFF7] dark:border-slate-800 rounded-[2rem] p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-[#1A1C20] dark:text-white">Unlocks achievement</h3>
                <p className="text-[9px] text-[#A0A3BD] mt-0.5">Real achievement progress unlocked</p>
              </div>
              <Switch checked={achievementToggle} onChange={setAchievementToggle} />
            </div>

            {achievementToggle && (
              <div className="space-y-4 pt-2">
                {achievements.map(ach => (
                  <div key={ach.id} className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className={`h-9 w-9 rounded-full shrink-0 flex items-center justify-center font-bold text-xs ${ach.avatarBg} border border-white shadow-sm`}>
                      {ach.avatar}
                    </div>
                    {/* Progress details */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-[#1A1C20] dark:text-white">
                        <span className="truncate">{ach.name}</span>
                        <span>{ach.progress}% Achieved</span>
                      </div>
                      {/* Custom Progress Bar */}
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          style={{ width: `${ach.progress}%` }} 
                          className="h-full bg-[#5D5FEF] rounded-full transition-all duration-500" 
                        />
                      </div>
                      <p className="text-[9px] text-[#A0A3BD]">{ach.timeLeft}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Best Sales / Top Performers Card */}
          <div className="bg-white dark:bg-slate-900 border border-[#F1EFF7] dark:border-slate-800 rounded-[2rem] p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-[#1A1C20] dark:text-white">Best sales</h3>
              <div className="flex items-center gap-1 text-[10px] text-[#A0A3BD] hover:text-[#5D5FEF] transition-colors cursor-pointer font-semibold">
                <span>VIEW ALL</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            <div className="space-y-3">
              {bestSales.map(item => (
                <div key={item.id} className="flex items-center justify-between gap-3 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-2xl transition-colors">
                  <div className="flex items-center gap-3">
                    {/* Item Icon Avatar */}
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${item.bg}`}>
                      <item.icon className="h-4.5 w-4.5" />
                    </div>
                    {/* Title & Score */}
                    <div>
                      <h4 className="text-xs font-bold text-[#1A1C20] dark:text-white leading-tight">{item.title}</h4>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star className="h-3 w-3 fill-amber-400 stroke-amber-400 text-amber-400" />
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{item.rating}</span>
                      </div>
                    </div>
                  </div>
                  {/* Order Button */}
                  <button className="bg-[#5D5FEF] text-white hover:bg-[#4d4fdf] text-[10px] font-bold py-1.5 px-3 rounded-lg shadow-sm shadow-[#5d5fef]/10 active:scale-95 transition-all cursor-pointer">
                    Order
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}
