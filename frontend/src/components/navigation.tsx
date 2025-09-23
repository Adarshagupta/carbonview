'use client'

import Link from 'next/link'
import { useAuthStore } from '@/lib/auth-store'
import { Button } from '@/components/ui/button'
import { 
  Leaf, 
  LogOut, 
  BarChart3, 
  ShoppingCart, 
  FileText, 
  Shield, 
  Coins, 
  Factory, 
  Recycle, 
  Search, 
  Award,
  Menu,
  X,
  User
} from 'lucide-react'
import { useState, useEffect } from 'react'

const navigationItems = [
  { name: 'Dashboard', href: '/', icon: BarChart3 },
  { name: 'Registry', href: '/registry', icon: FileText },
  { name: 'Marketplace', href: '/marketplace', icon: ShoppingCart },
  { name: 'Verification', href: '/verification', icon: Shield },
  { name: 'Tokenization', href: '/tokenization', icon: Coins },
  { name: 'Emissions', href: '/emissions', icon: Factory },
  { name: 'Retirement', href: '/retirement', icon: Recycle },
  { name: 'Audits', href: '/audits', icon: Search },
  { name: 'Certificates', href: '/certificates', icon: Award },
  { name: 'Blockchain', href: '/blockchain', icon: Leaf },
]

export function Navigation() {
  const { user, isAuthenticated, logout } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const getRoleBasedNavigation = () => {
    if (!user) {
      // Unauthenticated users see only basic navigation
      return [
        { name: 'Dashboard', href: '/', icon: BarChart3 },
        { name: 'Registry', href: '/registry', icon: FileText },
        { name: 'Marketplace', href: '/marketplace', icon: ShoppingCart },
      ]
    }
    
    switch (user.role) {
      case 'PROJECT_DEVELOPER':
        return [
          { name: 'Dashboard', href: '/', icon: BarChart3 },
          { name: 'My Projects', href: '/registry/my-projects', icon: FileText },
          { name: 'Registry', href: '/registry', icon: FileText },
          { name: 'Tokenization', href: '/tokenization', icon: Coins },
          { name: 'Blockchain', href: '/blockchain', icon: Leaf },
        ]
      case 'VERIFICATION_OFFICER':
        return navigationItems.filter(item => 
          ['Dashboard', 'Verification', 'Registry', 'Blockchain'].includes(item.name)
        )
      case 'COMPANY_BUYER':
        return navigationItems.filter(item => 
          ['Dashboard', 'Marketplace', 'Retirement', 'Certificates', 'Blockchain'].includes(item.name)
        )
      case 'AUDITOR':
        return navigationItems.filter(item => 
          ['Dashboard', 'Audits', 'Retirement', 'Blockchain'].includes(item.name)
        )
      case 'REGISTRY_INTEGRATOR':
        return navigationItems.filter(item => 
          ['Dashboard', 'Registry', 'Blockchain', 'Verification'].includes(item.name)
        )
      case 'PLATFORM_ADMIN':
        return navigationItems // Admin sees everything
      default:
        return navigationItems
    }
  }

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Leaf className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">CarbonCredits</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isClient && getRoleBasedNavigation().map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center space-x-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <item.icon className="h-4 w-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {isClient && isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="hidden sm:block text-sm">
                  <p className="font-medium">{user?.email}</p>
                  <p className="text-muted-foreground">{user?.role}</p>
                </div>
                <Link href="/profile">
                  <Button variant="outline" size="sm">
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            ) : isClient ? (
              <div className="flex items-center space-x-2">
                <Link href="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="grid grid-cols-2 gap-2">
              {isClient && getRoleBasedNavigation().map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex items-center space-x-2 p-2 rounded-md hover:bg-accent transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{item.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
