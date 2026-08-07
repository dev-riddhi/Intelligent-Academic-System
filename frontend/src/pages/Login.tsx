import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GraduationCap, Eye, EyeOff, Loader2 } from "lucide-react"

export default function Login() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      navigate("/")
    }, 1200)
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground transition-colors duration-300">
      {/* Left Pane - Premium Illustration & Info */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground relative overflow-hidden">
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        <div className="flex items-center gap-2 z-10">
          <div className="bg-primary-foreground text-primary p-1.5 rounded-lg flex items-center justify-center">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">Academia</span>
        </div>

        <div className="space-y-6 z-10 max-w-md">
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            The next generation of academic management.
          </h1>
          <p className="text-primary-foreground/80 text-base leading-relaxed">
            Manage student records, track daily attendance, customize curriculum layouts, and stay ahead with real-time analytics in a single unified dashboard.
          </p>
        </div>

        <div className="z-10 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} Academia Inc. All rights reserved.
        </div>
      </div>

      {/* Right Pane - Centered Form */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <div className="bg-primary text-primary-foreground p-3 rounded-xl inline-flex items-center justify-center w-12 h-12 mb-2 mx-auto lg:mx-0">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
            <p className="text-sm text-muted-foreground">
              Sign in to manage your institution's academics
            </p>
          </div>

          <Card className="border border-border/60 shadow-md">
            <form onSubmit={handleLogin}>
              <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>
                  Access all academic administration modules.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="email">Email address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="admin@academia.edu" 
                    required 
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <a href="#" className="text-xs font-semibold text-primary hover:underline">
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                    <Input 
                      id="password" 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      required 
                      disabled={isLoading}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </Button>
                <div className="text-xs text-center text-muted-foreground mt-2">
                  Sample Account: <span className="font-semibold text-foreground/80">admin@academia.edu</span> / any password
                </div>
              </CardFooter>
            </form>
          </Card>
        </div>
      </div>
    </div>
  )
}
