'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { apiService } from '@/lib/api-service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog'
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from '@/components/ui/alert-dialog'
import { 
  FileText, 
  Plus, 
  Search, 
  Calendar, 
  MapPin, 
  Leaf, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Eye,
  Check,
  X
} from 'lucide-react'
import Link from 'next/link'

interface Project {
  id: string
  name: string
  description: string
  methodology: string
  country: string
  vintage: string
  totalCredits: number
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'
  submitterId: string
  createdAt: string
  updatedAt: string
}

interface RegistryStats {
  totalProjects: number
  pendingProjects: number
  approvedProjects: number
  rejectedProjects: number
  totalCredits: number
  averageProjectSize: number
}

export default function RegistryPage() {
  const { user, isAuthenticated } = useAuthStore()
  const [projects, setProjects] = useState<Project[]>([])
  const [stats, setStats] = useState<RegistryStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [projectsRes, statsRes] = await Promise.allSettled([
        apiService.getProjects(),
        apiService.getRegistryStats()
      ])

      if (projectsRes.status === 'fulfilled') {
        console.log('Projects response:', projectsRes.value.data)
        const projectsData = projectsRes.value.data?.projects || projectsRes.value.data?.data?.projects || []
        setProjects(Array.isArray(projectsData) ? projectsData : [])
      }

      if (statsRes.status === 'fulfilled') {
        console.log('Stats response:', statsRes.value.data)
        const statsData = statsRes.value.data?.data || statsRes.value.data
        setStats(statsData || {
          totalProjects: 0,
          pendingProjects: 0,
          approvedProjects: 0,
          rejectedProjects: 0,
          totalCredits: 0,
          averageProjectSize: 0
        })
      }
    } catch (error) {
      console.error('Error fetching registry data:', error)
      setError('Failed to load registry data')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredProjects = projects.filter(project => {
    if (!project) return false
    
    const matchesSearch = (project.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (project.methodology?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                         (project.country?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'UNDER_REVIEW': return 'bg-yellow-100 text-yellow-800'
      case 'SUBMITTED': return 'bg-blue-100 text-blue-800'
      case 'DRAFT': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleApproveProject = async (projectId: string) => {
    try {
      await apiService.approveProject(projectId)
      setSuccess('Project approved successfully')
      fetchData()
    } catch {
      setError('Failed to approve project')
    }
  }

  const handleRejectProject = async (projectId: string, reason: string) => {
    try {
      await apiService.rejectProject(projectId, reason)
      setSuccess('Project rejected successfully')
      fetchData()
    } catch {
      setError('Failed to reject project')
    }
  }

  const handleDeleteProject = async (projectId: string) => {
    try {
      await apiService.deleteProject(projectId)
      setSuccess('Project deleted successfully')
      fetchData()
    } catch {
      setError('Failed to delete project')
    }
  }

  // Remove authentication requirement for browsing registry
  // Users can view projects but need to login to submit/manage

  return (
    <div className="space-y-8">
      {/* Public Access Banner */}
      {!isAuthenticated && (
        <Alert className="border-primary/20 bg-primary/5">
          <Leaf className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                Browse verified carbon credit projects and{' '}
                <Link href="/register" className="font-medium text-primary hover:underline">
                  register
                </Link>{' '}
                to submit your own projects.
              </span>
              <div className="flex space-x-2 ml-4">
                <Link href="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Sign Up</Button>
                </Link>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Project Registry</h1>
          <p className="text-muted-foreground">
            Manage carbon credit projects and track their status
          </p>
        </div>
        {isAuthenticated ? (
          <Link href="/registry/submit">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Submit Project
            </Button>
          </Link>
        ) : (
          <Link href="/login">
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Login to Submit Project
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approvedProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rejectedProjects}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
              <Leaf className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.totalCredits || 0).toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Project Size</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.averageProjectSize || 0).toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search projects..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="SUBMITTED">Submitted</SelectItem>
                  <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>Projects</CardTitle>
          <CardDescription>
            {filteredProjects.length} project(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Methodology</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Vintage</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((project) => (
                  <TableRow key={project?.id || 'unknown'}>
                    <TableCell className="font-medium">{project?.name || 'Unnamed Project'}</TableCell>
                    <TableCell>{project?.methodology || 'N/A'}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {project?.country || 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>{project?.vintage || 'N/A'}</TableCell>
                    <TableCell>{(project?.totalCredits || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(project?.status || 'UNKNOWN')}>
                        {(project?.status || 'UNKNOWN').replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {project?.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>{project?.name || 'Unnamed Project'}</DialogTitle>
                              <DialogDescription>
                                Project Details
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label>Description</Label>
                                <p className="text-sm text-muted-foreground">{project?.description || 'No description available'}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Methodology</Label>
                                  <p className="text-sm">{project?.methodology || 'N/A'}</p>
                                </div>
                                <div>
                                  <Label>Country</Label>
                                  <p className="text-sm">{project?.country || 'N/A'}</p>
                                </div>
                                <div>
                                  <Label>Vintage</Label>
                                  <p className="text-sm">{project?.vintage || 'N/A'}</p>
                                </div>
                                <div>
                                  <Label>Total Credits</Label>
                                  <p className="text-sm">{(project?.totalCredits || 0).toLocaleString()}</p>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        {user?.role === 'VERIFICATION_OFFICER' && project?.status === 'SUBMITTED' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleApproveProject(project?.id || '')}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <X className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Reject Project</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to reject this project? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <div className="py-4">
                                  <Label htmlFor="reject-reason">Reason for rejection</Label>
                                  <Textarea
                                    id="reject-reason"
                                    placeholder="Enter reason for rejection..."
                                    className="mt-2"
                                  />
                                </div>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      const reason = (document.getElementById('reject-reason') as HTMLTextAreaElement)?.value || 'No reason provided'
                                      handleRejectProject(project?.id || '', reason)
                                    }}
                                  >
                                    Reject Project
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}

                        {user?.role === 'PROJECT_DEVELOPER' && project?.submitterId === user.id && (
                          <>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Project</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this project? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteProject(project?.id || '')}
                                  >
                                    Delete Project
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Error/Success Messages */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}