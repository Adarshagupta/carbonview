'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Calendar, 
  FileText, 
  CheckCircle, 
  MapPin,
  Leaf,
  DollarSign,
  Coins,
  Eye,
  Edit
} from 'lucide-react'
import Link from 'next/link'
import { api, endpoints } from '@/lib/api'

interface Project {
  id: string
  name: string
  description: string
  projectType: 'SOLAR' | 'WIND' | 'FOREST' | 'MANGROVE' | 'OTHER'
  methodology: string
  country: string
  region: string
  coordinates: {
    latitude: number
    longitude: number
  }
  registry: 'VERRA' | 'GOLD_STANDARD' | 'GOVERNMENT'
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'REQUIRES_REVISION'
  creditsIssued: number
  creditsAvailable: number
  creditsRetired: number
  pricePerCredit: number
  totalValue: number
  startDate: string
  endDate: string
  verificationPeriod: string
  projectDocuments: string[]
  verificationDocuments: string[]
  createdAt: string
  updatedAt: string
  submittedAt?: string
  approvedAt?: string
  rejectionReason?: string
}

interface DeveloperStats {
  totalProjects: number
  approvedProjects: number
  pendingProjects: number
  totalCreditsIssued: number
  totalCreditsAvailable: number
  totalCreditsRetired: number
  totalValue: number
  averagePricePerCredit: number
}

export default function MyProjectsPage() {
  const { user, isAuthenticated } = useAuthStore()
  const [projects, setProjects] = useState<Project[]>([])
  const [stats, setStats] = useState<DeveloperStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  useEffect(() => {
    const fetchData = async () => {
      if (!isAuthenticated || user?.role !== 'PROJECT_DEVELOPER') {
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        setError('')

        // Fetch user's projects
        const projectsResponse = await api.get(endpoints.registry.projects)

        // Fetch registry stats
        const statsResponse = await api.get(endpoints.registry.stats)

        if (projectsResponse.data?.success) {
          const projectsData = projectsResponse.data.data?.projects || []
          // Map backend field names to frontend interface
          const mappedProjects = projectsData.map((project: unknown) => {
            const proj = project as Record<string, any>
            return {
            id: project.id,
            name: project.projectName || 'Unnamed Project',
            description: project.description || '',
            projectType: project.projectType || 'OTHER',
            methodology: project.methodology || '',
            country: project.location?.country || '',
            region: project.location?.state || '',
            coordinates: {
              latitude: project.location?.coordinates?.lat || 0,
              longitude: project.location?.coordinates?.lng || 0
            },
            registry: project.standard || 'GOVERNMENT',
            status: project.status || 'DRAFT',
            creditsIssued: project.issuedCredits || 0,
            creditsAvailable: project.availableCredits || 0,
            creditsRetired: project.retiredCredits || 0,
            pricePerCredit: 0, // This would need to be calculated or stored separately
            totalValue: (project.availableCredits || 0) * 0, // This would need actual pricing
            startDate: project.createdAt || '',
            endDate: project.expiryDate || '',
            verificationPeriod: '',
            projectDocuments: [],
            verificationDocuments: [],
            createdAt: project.createdAt || '',
            updatedAt: project.updatedAt || '',
            submittedAt: project.createdAt,
            approvedAt: project.status === 'APPROVED' ? project.updatedAt : undefined,
            rejectionReason: project.status === 'REJECTED' ? 'Project rejected' : undefined
          }))
          setProjects(Array.isArray(mappedProjects) ? mappedProjects : [])
        }

        if (statsResponse.data?.success) {
          const statsData = statsResponse.data.data
          setStats({
            totalProjects: statsData?.totalProjects || 0,
            approvedProjects: statsData?.approvedProjects || 0,
            pendingProjects: statsData?.pendingProjects || 0,
            totalCreditsIssued: statsData?.totalCreditsIssued || 0,
            totalCreditsAvailable: statsData?.totalCreditsAvailable || 0,
            totalCreditsRetired: statsData?.totalCreditsRetired || 0,
            totalValue: statsData?.totalValue || 0,
            averagePricePerCredit: statsData?.averagePricePerCredit || 0
          })
        }
      } catch (error) {
        console.error('Error fetching developer data:', error)
        setError('Failed to load projects data. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [isAuthenticated, user])

  const filteredProjects = projects.filter(project => {
    if (!project) return false
    
    const matchesSearch = (project.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (project.description?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    const matchesType = typeFilter === 'all' || project.projectType === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'UNDER_REVIEW': return 'bg-blue-100 text-blue-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'REQUIRES_REVISION': return 'bg-orange-100 text-orange-800'
      case 'DRAFT': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SOLAR': return '☀️'
      case 'WIND': return '💨'
      case 'FOREST': return '🌲'
      case 'MANGROVE': return '🌊'
      default: return '🌱'
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-8">Please log in to access your projects.</p>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (user?.role !== 'PROJECT_DEVELOPER') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">This page is only accessible to project developers.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Projects</h1>
          <p className="text-gray-600 mt-2">Manage your carbon credit projects and track their performance</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalProjects}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.approvedProjects} approved
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Credits Issued</CardTitle>
                <Coins className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCreditsIssued.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.totalCreditsAvailable.toLocaleString()} available
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Credits Retired</CardTitle>
                <Leaf className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCreditsRetired.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.totalCreditsIssued > 0 ? ((stats.totalCreditsRetired / stats.totalCreditsIssued) * 100).toFixed(1) : 0}% of issued
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${stats.totalValue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  ${stats.averagePricePerCredit.toFixed(2)} avg per credit
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Link href="/registry/submit">
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Submit New Project
            </Button>
          </Link>
          <Link href="/tokenization">
            <Button variant="outline" className="w-full sm:w-auto">
              <Coins className="h-4 w-4 mr-2" />
              Tokenize Credits
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="DRAFT">Draft</option>
                  <option value="SUBMITTED">Submitted</option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="REQUIRES_REVISION">Requires Revision</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  <option value="SOLAR">Solar</option>
                  <option value="WIND">Wind</option>
                  <option value="FOREST">Forest</option>
                  <option value="MANGROVE">Mangrove</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Projects List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading your projects...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                    ? 'Try adjusting your filters to see more projects.'
                    : 'Get started by submitting your first carbon credit project.'}
                </p>
                <Link href="/registry/submit">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Submit Project
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            filteredProjects.map((project) => (
              <Card key={project?.id || 'unknown'} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{getTypeIcon(project?.projectType || 'OTHER')}</span>
                      <div>
                        <CardTitle className="text-lg">{project?.name || 'Unnamed Project'}</CardTitle>
                        <CardDescription className="flex items-center space-x-2 mt-1">
                          <MapPin className="h-4 w-4" />
                          <span>{project?.country || 'N/A'}, {project?.region || 'N/A'}</span>
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(project?.status || 'UNKNOWN')}>
                        {(project?.status || 'UNKNOWN').replace('_', ' ')}
                      </Badge>
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4 line-clamp-2">{project?.description || 'No description available'}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-500">Credits Issued</div>
                      <div className="font-semibold">{(project?.creditsIssued || 0).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Available</div>
                      <div className="font-semibold">{(project?.creditsAvailable || 0).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Retired</div>
                      <div className="font-semibold">{(project?.creditsRetired || 0).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Price per Credit</div>
                      <div className="font-semibold">${(project?.pricePerCredit || 0).toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        Created {project?.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                      {project?.submittedAt && (
                        <span className="flex items-center">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Submitted {new Date(project.submittedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium">${(project?.totalValue || 0).toLocaleString()}</span>
                      <span className="text-gray-400">total value</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
