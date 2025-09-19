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
  DialogFooter, 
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
  Shield, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  FileText,
  MapPin,
  Leaf,
  TrendingUp,
  Users,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'

interface VerificationRequest {
  id: string
  projectName: string
  methodology: string
  country: string
  vintage: string
  totalCredits: number
  status: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED' | 'COMPLETED'
  requestType: 'INITIAL' | 'RENEWAL' | 'AMENDMENT'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  submitterId: string
  submitterName: string
  verifierId?: string
  verifierName?: string
  submittedAt: string
  dueDate?: string
  completedAt?: string
  notes?: string
}

interface VerificationStats {
  totalRequests: number
  pendingRequests: number
  inProgressRequests: number
  approvedRequests: number
  rejectedRequests: number
  completedRequests: number
  averageProcessingTime: number
  totalCreditsVerified: number
}

export default function VerificationPage() {
  const { user, isAuthenticated } = useAuthStore()
  const [requests, setRequests] = useState<VerificationRequest[]>([])
  const [stats, setStats] = useState<VerificationStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [approvalNotes, setApprovalNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [requestsRes, statsRes] = await Promise.allSettled([
        apiService.getVerificationRequests(),
        apiService.getVerificationStats()
      ])

      if (requestsRes.status === 'fulfilled') {
        setRequests(requestsRes.value.data?.requests || [])
      }

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data || {
          totalRequests: 0,
          pendingRequests: 0,
          inProgressRequests: 0,
          approvedRequests: 0,
          rejectedRequests: 0,
          completedRequests: 0,
          averageProcessingTime: 0,
          totalCreditsVerified: 0
        })
      }
    } catch (error) {
      console.error('Error fetching verification data:', error)
      setError('Failed to load verification data')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.methodology.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.country.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'COMPLETED': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-100 text-red-800'
      case 'HIGH': return 'bg-orange-100 text-orange-800'
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800'
      case 'LOW': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleApproveRequest = async (requestId: string) => {
    setIsSubmitting(true)
    try {
      await apiService.approveVerificationRequest(requestId, { notes: approvalNotes })
      setSuccess('Verification request approved successfully')
      setApprovalNotes('')
      fetchData()
    } catch (error) {
      setError('Failed to approve verification request')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRejectRequest = async (requestId: string) => {
    setIsSubmitting(true)
    try {
      await apiService.rejectVerificationRequest(requestId, rejectionReason)
      setSuccess('Verification request rejected')
      setRejectionReason('')
      fetchData()
    } catch (error) {
      setError('Failed to reject verification request')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCompleteRequest = async (requestId: string, completionData: any) => {
    setIsSubmitting(true)
    try {
      await apiService.completeVerificationRequest(requestId, completionData)
      setSuccess('Verification request completed successfully')
      fetchData()
    } catch (error) {
      setError('Failed to complete verification request')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteRequest = async (requestId: string) => {
    try {
      await apiService.updateVerificationRequest(requestId, { status: 'CANCELLED' })
      setSuccess('Verification request cancelled')
      fetchData()
    } catch (error) {
      setError('Failed to cancel verification request')
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          Please log in to access verification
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
          <h1 className="text-3xl font-bold">Verification Requests</h1>
          <p className="text-muted-foreground">
            Manage carbon credit verification requests and approvals
          </p>
        </div>
        <Link href="/verification/submit">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Submit Request
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-8 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <AlertTriangle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.inProgressRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.approvedRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.rejectedRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completedRequests}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Processing Time</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageProcessingTime} days</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Credits Verified</CardTitle>
              <Leaf className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.totalCreditsVerified || 0).toLocaleString()}</div>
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
                  placeholder="Search requests..."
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
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-48">
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="URGENT">Urgent</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Verification Requests</CardTitle>
          <CardDescription>
            {filteredRequests.length} request(s) found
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
                  <TableHead>Project</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Submitter</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{request.projectName}</div>
                        <div className="text-sm text-muted-foreground">
                          {request.methodology} • {request.country} • {request.vintage}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{(request.totalCredits || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(request.priority)}>
                        {request.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>{request.submitterName}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(request.submittedAt).toLocaleDateString()}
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
                              <DialogTitle>{request.projectName}</DialogTitle>
                              <DialogDescription>
                                Verification Request Details
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Methodology</Label>
                                  <p className="text-sm">{request.methodology}</p>
                                </div>
                                <div>
                                  <Label>Country</Label>
                                  <p className="text-sm">{request.country}</p>
                                </div>
                                <div>
                                  <Label>Vintage</Label>
                                  <p className="text-sm">{request.vintage}</p>
                                </div>
                                <div>
                                  <Label>Total Credits</Label>
                                  <p className="text-sm">{(request.totalCredits || 0).toLocaleString()}</p>
                                </div>
                                <div>
                                  <Label>Request Type</Label>
                                  <p className="text-sm">{request.requestType}</p>
                                </div>
                                <div>
                                  <Label>Priority</Label>
                                  <p className="text-sm">{request.priority}</p>
                                </div>
                              </div>
                              
                              {request.notes && (
                                <div>
                                  <Label>Notes</Label>
                                  <p className="text-sm text-muted-foreground">{request.notes}</p>
                                </div>
                              )}

                              {request.dueDate && (
                                <div>
                                  <Label>Due Date</Label>
                                  <p className="text-sm">{new Date(request.dueDate).toLocaleString()}</p>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>

                        {user?.role === 'VERIFICATION_OFFICER' && request.status === 'PENDING' && (
                          <>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Approve Verification Request</DialogTitle>
                                  <DialogDescription>
                                    Add notes for the approval
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="approval-notes">Approval Notes</Label>
                                    <Textarea
                                      id="approval-notes"
                                      placeholder="Enter approval notes..."
                                      value={approvalNotes}
                                      onChange={(e) => setApprovalNotes(e.target.value)}
                                    />
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button
                                    onClick={() => handleApproveRequest(request.id)}
                                    disabled={isSubmitting}
                                  >
                                    Approve Request
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>

                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Reject Verification Request</DialogTitle>
                                  <DialogDescription>
                                    Provide reason for rejection
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="rejection-reason">Rejection Reason</Label>
                                    <Textarea
                                      id="rejection-reason"
                                      placeholder="Enter rejection reason..."
                                      value={rejectionReason}
                                      onChange={(e) => setRejectionReason(e.target.value)}
                                    />
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button
                                    variant="destructive"
                                    onClick={() => handleRejectRequest(request.id)}
                                    disabled={isSubmitting}
                                  >
                                    Reject Request
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </>
                        )}

                        {user?.role === 'VERIFICATION_OFFICER' && request.status === 'IN_PROGRESS' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCompleteRequest(request.id, {})}
                            disabled={isSubmitting}
                          >
                            Complete
                          </Button>
                        )}

                        {user?.role === 'PROJECT_DEVELOPER' && request.submitterId === user.id && request.status === 'PENDING' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Request</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to cancel this verification request? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteRequest(request.id)}
                                >
                                  Cancel Request
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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