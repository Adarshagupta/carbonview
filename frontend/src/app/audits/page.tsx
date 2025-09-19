'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  Filter, 
  Calendar, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  User,
  MapPin,
  Recycle,
  AlertCircle,
  TrendingUp,
  Shield,
  Award
} from 'lucide-react'
import Link from 'next/link'
import { api, endpoints } from '@/lib/api'

interface AuditRequest {
  id: string
  projectId?: string
  retirementId?: string
  requestType: 'PROJECT_AUDIT' | 'RETIREMENT_VERIFICATION'
  title: string
  description: string
  requesterName: string
  requesterEmail: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  submittedAt: string
  dueDate?: string
  completedAt?: string
  auditorId?: string
  findings?: string
  recommendations?: string
}

interface RetirementVerification {
  id: string
  retirementId: string
  projectName: string
  creditsRetired: number
  retirementReason: string
  certificateUri?: string
  requesterName: string
  status: 'PENDING' | 'VERIFIED' | 'REJECTED'
  submittedAt: string
  verifiedAt?: string
  verificationNotes?: string
}

interface AuditStats {
  totalAudits: number
  pendingAudits: number
  inProgressAudits: number
  completedAudits: number
  totalRetirementVerifications: number
  pendingRetirementVerifications: number
  verifiedRetirements: number
  averageAuditTime: number
}

export default function AuditorDashboard() {
  const { user, isAuthenticated } = useAuthStore()
  const [auditRequests, setAuditRequests] = useState<AuditRequest[]>([])
  const [retirementVerifications, setRetirementVerifications] = useState<RetirementVerification[]>([])
  const [stats, setStats] = useState<AuditStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [auditsRes, retirementRes, statsRes] = await Promise.allSettled([
          api.get(endpoints.audits.requests),
          api.get(endpoints.retirement.requests),
          api.get(endpoints.audits.stats)
        ])

        if (auditsRes.status === 'fulfilled') {
          setAuditRequests(auditsRes.value.data.data?.audits || [])
        }

        if (retirementRes.status === 'fulfilled') {
          setRetirementVerifications(retirementRes.value.data.data?.requests || [])
        }

        if (statsRes.status === 'fulfilled') {
          setStats(statsRes.value.data.data || {
            totalAudits: 0,
            pendingAudits: 0,
            inProgressAudits: 0,
            completedAudits: 0,
            totalRetirementVerifications: 0,
            pendingRetirementVerifications: 0,
            verifiedRetirements: 0,
            averageAuditTime: 0
          })
        }
      } catch (error) {
        console.error('Error fetching audit data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredAuditRequests = auditRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requesterName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === 'all' || request.requestType === typeFilter
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'text-green-600 bg-green-100'
      case 'VERIFIED': return 'text-green-600 bg-green-100'
      case 'IN_PROGRESS': return 'text-blue-600 bg-blue-100'
      case 'PENDING': return 'text-yellow-600 bg-yellow-100'
      case 'REJECTED': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'text-red-600 bg-red-100'
      case 'HIGH': return 'text-orange-600 bg-orange-100'
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100'
      case 'LOW': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle className="h-4 w-4" />
      case 'VERIFIED': return <CheckCircle className="h-4 w-4" />
      case 'IN_PROGRESS': return <Clock className="h-4 w-4" />
      case 'PENDING': return <AlertCircle className="h-4 w-4" />
      case 'REJECTED': return <XCircle className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  if (!isAuthenticated || user?.role !== 'AUDITOR') {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          This dashboard is only available for Auditors
        </p>
        <Link href="/login">
          <Button>Login</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Auditor Dashboard</h1>
          <p className="text-muted-foreground">
            Conduct audits and verify retirement claims
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Search className="h-8 w-8 text-purple-600" />
          <span className="text-lg font-medium">Auditor</span>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Audits</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAudits}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Audits</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingAudits}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Retirement Verifications</CardTitle>
              <Recycle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRetirementVerifications}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Audit Time</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageAuditTime}h</div>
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
                  placeholder="Search audit requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full h-10 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">All Types</option>
                <option value="PROJECT_AUDIT">Project Audit</option>
                <option value="RETIREMENT_VERIFICATION">Retirement Verification</option>
              </select>
            </div>
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full h-10 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredAuditRequests.length > 0 ? (
          filteredAuditRequests.map((request) => (
            <Card key={request.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{request.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {request.requestType.replace('_', ' ')} • {request.requesterName}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col space-y-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(request.status)}`}>
                      {getStatusIcon(request.status)}
                      <span>{request.status.replace('_', ' ')}</span>
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                      {request.priority}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {request.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium">Requested by</div>
                      <div className="text-muted-foreground">
                        {request.requesterName}
                      </div>
                    </div>
                    <div>
                      <div className="font-medium">Due Date</div>
                      <div className="text-muted-foreground">
                        {request.dueDate ? new Date(request.dueDate).toLocaleDateString() : 'Not set'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3 mr-1" />
                      {new Date(request.submittedAt).toLocaleDateString()}
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                      {request.status === 'PENDING' && (
                        <Button size="sm">
                          Start Audit
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No audit requests found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || typeFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'No audit requests are currently pending'
              }
            </p>
          </div>
        )}
      </div>

      {/* Retirement Verifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Recycle className="h-5 w-5" />
            <span>Retirement Verification Queue</span>
          </CardTitle>
          <CardDescription>
            Verify retirement claims and certificate authenticity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {retirementVerifications.slice(0, 5).map((verification) => (
              <div key={verification.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{verification.projectName}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(verification.status)}`}>
                      {verification.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {(verification.creditsRetired || 0).toLocaleString()} credits • {verification.requesterName}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                  {verification.status === 'PENDING' && (
                    <Button size="sm">
                      Verify
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {retirementVerifications.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No retirement verifications pending
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Common audit tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/audits/pending">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Clock className="h-6 w-6" />
                <span>Pending Audits</span>
              </Button>
            </Link>
            <Link href="/audits/retirement-verification">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Recycle className="h-6 w-6" />
                <span>Retirement Verification</span>
              </Button>
            </Link>
            <Link href="/audits/reports">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <FileText className="h-6 w-6" />
                <span>Audit Reports</span>
              </Button>
            </Link>
            <Link href="/audits/guidelines">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Shield className="h-6 w-6" />
                <span>Audit Guidelines</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
