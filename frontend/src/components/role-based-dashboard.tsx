'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  FileText, 
  Shield, 
  ShoppingCart, 
  Search, 
  Coins, 
  Recycle, 
  Award,
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  BarChart3,
  Factory,
  Leaf,
  Plus
} from 'lucide-react'
import Link from 'next/link'
import { api, endpoints } from '@/lib/api'

interface DashboardStats {
  totalProjects?: number
  pendingProjects?: number
  approvedProjects?: number
  totalListings?: number
  activeListings?: number
  totalVolume?: number
  pendingVerifications?: number
  completedVerifications?: number
  totalAudits?: number
  pendingAudits?: number
  totalRetirements?: number
  pendingRetirements?: number
  totalCredits?: number
  integratedRegistries?: number
  syncOperations?: number
  apiCalls?: number
}

export default function RoleBasedDashboard() {
  const { user, isAuthenticated } = useAuthStore()
  const [stats, setStats] = useState<DashboardStats>({})
  const [, setIsLoading] = useState(true)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const promises = []
        
        // Always fetch basic stats
        promises.push(api.get(endpoints.registry.stats))
        promises.push(api.get(endpoints.marketplace.stats))
        
        // Role-specific stats
        if (user?.role === 'VERIFICATION_OFFICER') {
          promises.push(api.get(endpoints.verification.stats))
        }
        if (user?.role === 'AUDITOR') {
          promises.push(api.get(endpoints.audits.stats))
        }
        if (user?.role === 'COMPANY_BUYER') {
          promises.push(api.get(endpoints.retirement.stats))
        }

        const results = await Promise.allSettled(promises)
        
        const newStats: DashboardStats = {}
        
        // Registry stats
        if (results[0].status === 'fulfilled') {
          const registryData = results[0].value.data.data
          newStats.totalProjects = registryData?.totalProjects || 0
          newStats.pendingProjects = registryData?.pendingProjects || 0
          newStats.approvedProjects = registryData?.approvedProjects || 0
        }
        
        // Marketplace stats
        if (results[1].status === 'fulfilled') {
          const marketplaceData = results[1].value.data.data
          newStats.totalListings = marketplaceData?.totalListings || 0
          newStats.activeListings = marketplaceData?.activeListings || 0
          newStats.totalVolume = marketplaceData?.totalVolume || 0
        }
        
        // Verification stats
        if (user?.role === 'VERIFICATION_OFFICER' && results[2]?.status === 'fulfilled') {
          const verificationData = results[2].value.data.data
          newStats.pendingVerifications = verificationData?.pendingRequests || 0
          newStats.completedVerifications = verificationData?.completedRequests || 0
        }
        
        // Audit stats
        if (user?.role === 'AUDITOR' && results[2]?.status === 'fulfilled') {
          const auditData = results[2].value.data.data
          newStats.totalAudits = auditData?.totalAudits || 0
          newStats.pendingAudits = auditData?.pendingAudits || 0
        }
        
        // Retirement stats
        if (user?.role === 'COMPANY_BUYER' && results[2]?.status === 'fulfilled') {
          const retirementData = results[2].value.data.data
          newStats.totalRetirements = retirementData?.totalRetirements || 0
          newStats.pendingRetirements = retirementData?.pendingRetirements || 0
        }
        
        setStats(newStats)
      } catch (error) {
        console.error('Error fetching dashboard stats:', error)
      } finally {
        setIsLoading(false)
      }
    }

    // Always fetch basic stats for public display
    fetchStats()
  }, [user, isAuthenticated])

  if (!isClient) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="space-y-12">
        {/* Hero Section */}
        <div className="text-center py-16 bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl">
          <div className="max-w-4xl mx-auto px-6">
            <Leaf className="h-16 w-16 text-primary mx-auto mb-6" />
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Welcome to CarbonCredits
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              The world&apos;s leading marketplace for verified carbon credits. Trade, retire, and manage carbon offsets with transparency and trust.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="px-8">
                  <Plus className="h-5 w-5 mr-2" />
                  Start Trading
                </Button>
              </Link>
              <Link href="/marketplace">
                <Button variant="outline" size="lg" className="px-8">
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Browse Marketplace
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center p-6">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Verified Projects</h3>
            <p className="text-muted-foreground">
              All projects are verified by certified auditors and follow international standards.
            </p>
            <Link href="/registry" className="inline-block mt-4">
              <Button variant="ghost" size="sm">
                Explore Projects →
              </Button>
            </Link>
          </Card>

          <Card className="text-center p-6">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Global Marketplace</h3>
            <p className="text-muted-foreground">
              Trade carbon credits from projects worldwide with transparent pricing and instant settlement.
            </p>
            <Link href="/marketplace" className="inline-block mt-4">
              <Button variant="ghost" size="sm">
                View Marketplace →
              </Button>
            </Link>
          </Card>

          <Card className="text-center p-6">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Blockchain Security</h3>
            <p className="text-muted-foreground">
              Every transaction is secured on the blockchain, ensuring transparency and preventing double-counting.
            </p>
            <Link href="/blockchain" className="inline-block mt-4">
              <Button variant="ghost" size="sm">
                Learn More →
              </Button>
            </Link>
          </Card>
        </div>

        {/* Stats Section */}
        <div className="bg-muted/30 rounded-2xl p-8">
          <h2 className="text-3xl font-bold text-center mb-8">Platform Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {stats.totalProjects || 0}
              </div>
              <div className="text-muted-foreground">Active Projects</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">
                {stats.totalListings || 0}
              </div>
              <div className="text-muted-foreground">Marketplace Listings</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                ${(stats.totalVolume || 0).toLocaleString()}
              </div>
              <div className="text-muted-foreground">Total Volume Traded</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {(stats.totalCredits || 0).toLocaleString()}
              </div>
              <div className="text-muted-foreground">Credits Available</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center py-12 bg-primary/5 rounded-2xl">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Trading?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of companies and projects already using our platform to trade carbon credits and fight climate change.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="px-8">
                Create Account
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'PROJECT_DEVELOPER': return 'Project Developer'
      case 'COMPANY_BUYER': return 'Company Buyer'
      case 'AUDITOR': return 'Auditor'
      case 'VERIFICATION_OFFICER': return 'Verification Officer'
      case 'PLATFORM_ADMIN': return 'Platform Admin'
      case 'REGISTRY_INTEGRATOR': return 'Registry Integrator'
      default: return role
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'PROJECT_DEVELOPER': return 'text-green-600 bg-green-100'
      case 'COMPANY_BUYER': return 'text-blue-600 bg-blue-100'
      case 'AUDITOR': return 'text-purple-600 bg-purple-100'
      case 'VERIFICATION_OFFICER': return 'text-orange-600 bg-orange-100'
      case 'PLATFORM_ADMIN': return 'text-red-600 bg-red-100'
      case 'REGISTRY_INTEGRATOR': return 'text-indigo-600 bg-indigo-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'PROJECT_DEVELOPER': return <FileText className="h-5 w-5" />
      case 'COMPANY_BUYER': return <ShoppingCart className="h-5 w-5" />
      case 'AUDITOR': return <Search className="h-5 w-5" />
      case 'VERIFICATION_OFFICER': return <Shield className="h-5 w-5" />
      case 'PLATFORM_ADMIN': return <BarChart3 className="h-5 w-5" />
      case 'REGISTRY_INTEGRATOR': return <Coins className="h-5 w-5" />
      default: return <Users className="h-5 w-5" />
    }
  }

  const getQuickActions = (role: string) => {
    switch (role) {
      case 'PROJECT_DEVELOPER':
        return [
          { name: 'Submit Project', href: '/registry/submit', icon: FileText, color: 'text-green-600' },
          { name: 'My Projects', href: '/registry/my-projects', icon: BarChart3, color: 'text-blue-600' },
          { name: 'Tokenization', href: '/tokenization/submit', icon: Coins, color: 'text-purple-600' },
        ]
      case 'VERIFICATION_OFFICER':
        return [
          { name: 'Pending Verifications', href: '/verification/pending', icon: Clock, color: 'text-yellow-600' },
          { name: 'Verification Queue', href: '/verification/queue', icon: Shield, color: 'text-orange-600' },
          { name: 'Completed Reviews', href: '/verification/completed', icon: CheckCircle, color: 'text-green-600' },
        ]
      case 'COMPANY_BUYER':
        return [
          { name: 'Browse Marketplace', href: '/marketplace', icon: ShoppingCart, color: 'text-blue-600' },
          { name: 'My Purchases', href: '/marketplace/my-purchases', icon: Award, color: 'text-green-600' },
          { name: 'Retire Credits', href: '/retirement/submit', icon: Recycle, color: 'text-red-600' },
        ]
      case 'AUDITOR':
        return [
          { name: 'Audit Requests', href: '/audits/pending', icon: Search, color: 'text-purple-600' },
          { name: 'Retirement Verification', href: '/audits/retirement-verification', icon: Recycle, color: 'text-red-600' },
          { name: 'Audit Reports', href: '/audits/reports', icon: FileText, color: 'text-blue-600' },
        ]
      case 'REGISTRY_INTEGRATOR':
        return [
          { name: 'Integration Dashboard', href: '/registry/integration', icon: Coins, color: 'text-purple-600' },
          { name: 'Registry Sync', href: '/registry/sync', icon: FileText, color: 'text-blue-600' },
          { name: 'API Management', href: '/registry/api', icon: BarChart3, color: 'text-green-600' },
        ]
      case 'PLATFORM_ADMIN':
        return [
          { name: 'Platform Overview', href: '/admin/overview', icon: BarChart3, color: 'text-red-600' },
          { name: 'User Management', href: '/admin/users', icon: Users, color: 'text-blue-600' },
          { name: 'System Settings', href: '/admin/settings', icon: Factory, color: 'text-gray-600' },
        ]
      default:
        return []
    }
  }

  const getRoleStats = (role: string) => {
    switch (role) {
      case 'PROJECT_DEVELOPER':
        return [
          { title: 'My Projects', value: stats.totalProjects || 0, icon: FileText, color: 'text-green-600' },
          { title: 'Pending Approval', value: stats.pendingProjects || 0, icon: Clock, color: 'text-yellow-600' },
          { title: 'Approved Projects', value: stats.approvedProjects || 0, icon: CheckCircle, color: 'text-green-600' },
        ]
      case 'VERIFICATION_OFFICER':
        return [
          { title: 'Pending Reviews', value: stats.pendingVerifications || 0, icon: Clock, color: 'text-yellow-600' },
          { title: 'Completed Reviews', value: stats.completedVerifications || 0, icon: CheckCircle, color: 'text-green-600' },
          { title: 'Total Projects', value: stats.totalProjects || 0, icon: FileText, color: 'text-blue-600' },
        ]
      case 'COMPANY_BUYER':
        return [
          { title: 'Active Listings', value: stats.activeListings || 0, icon: ShoppingCart, color: 'text-blue-600' },
          { title: 'Total Volume', value: `$${(stats.totalVolume || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-green-600' },
          { title: 'My Retirements', value: stats.totalRetirements || 0, icon: Recycle, color: 'text-red-600' },
        ]
      case 'AUDITOR':
        return [
          { title: 'Pending Audits', value: stats.pendingAudits || 0, icon: Clock, color: 'text-yellow-600' },
          { title: 'Total Audits', value: stats.totalAudits || 0, icon: Search, color: 'text-purple-600' },
          { title: 'Retirement Checks', value: stats.pendingRetirements || 0, icon: Recycle, color: 'text-red-600' },
        ]
      case 'REGISTRY_INTEGRATOR':
        return [
          { title: 'Integrated Registries', value: stats.integratedRegistries || 0, icon: Coins, color: 'text-purple-600' },
          { title: 'Sync Operations', value: stats.syncOperations || 0, icon: FileText, color: 'text-blue-600' },
          { title: 'API Calls Today', value: stats.apiCalls || 0, icon: BarChart3, color: 'text-green-600' },
        ]
      case 'PLATFORM_ADMIN':
        return [
          { title: 'Total Projects', value: stats.totalProjects || 0, icon: FileText, color: 'text-blue-600' },
          { title: 'Total Listings', value: stats.totalListings || 0, icon: ShoppingCart, color: 'text-green-600' },
          { title: 'Platform Volume', value: `$${(stats.totalVolume || 0).toLocaleString()}`, icon: TrendingUp, color: 'text-purple-600' },
        ]
      default:
        return []
    }
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center">
        <div className="flex items-center justify-center space-x-3 mb-4">
          {getRoleIcon(user?.role || '')}
          <h1 className="text-4xl font-bold">
            Welcome back, {user?.firstName}!
          </h1>
        </div>
        <p className="text-muted-foreground text-lg mb-4">
          {getRoleDisplayName(user?.role || '')} Dashboard
        </p>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(user?.role || '')}`}>
          {getRoleDisplayName(user?.role || '')}
        </span>
      </div>

      {/* Role Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {getRoleStats(user?.role || '').map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common tasks for {getRoleDisplayName(user?.role || '')}s
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {getQuickActions(user?.role || '').map((action, index) => (
              <Link key={index} href={action.href}>
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <action.icon className={`h-6 w-6 ${action.color}`} />
                  <span>{action.name}</span>
                </Button>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Role-specific Information */}
      <Card>
        <CardHeader>
          <CardTitle>Your Role: {getRoleDisplayName(user?.role || '')}</CardTitle>
          <CardDescription>
            {user?.role === 'PROJECT_DEVELOPER' && 'Submit and manage carbon credit projects for verification and tokenization.'}
            {user?.role === 'VERIFICATION_OFFICER' && 'Review and verify carbon credit projects submitted by developers.'}
            {user?.role === 'COMPANY_BUYER' && 'Purchase carbon credits from the marketplace and manage retirement.'}
            {user?.role === 'AUDITOR' && 'Conduct audits and verify retirement claims for transparency.'}
            {user?.role === 'PLATFORM_ADMIN' && 'Manage the entire platform and oversee all operations.'}
            {user?.role === 'REGISTRY_INTEGRATOR' && 'Integrate with external registries and manage tokenization.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Verification Status</h4>
              <div className="text-sm text-muted-foreground">
                Status: {user?.verificationStatus || 'Not verified'}
              </div>
              <div className="text-sm text-muted-foreground">
                Level: {user?.verificationLevel || 0}
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Account Information</h4>
              <div className="text-sm text-muted-foreground">
                Email: {user?.email}
              </div>
              <div className="text-sm text-muted-foreground">
                Member since: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
