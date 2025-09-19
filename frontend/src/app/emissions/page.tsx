'use client'

import { useState, useEffect } from 'react'
import { apiService } from '@/lib/api-service'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  Factory, 
  TrendingUp, 
  Calendar, 
  MapPin, 
  Plus,
  FileText,
  Download,
  Eye,
  Edit,
  Search
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

interface EmissionRecord {
  id: string
  projectId: string
  projectName: string
  methodology: string
  country: string
  region: string
  emissionType: 'CO2' | 'CH4' | 'N2O' | 'OTHER'
  amount: number
  unit: string
  measurementPeriod: string
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED'
  verifiedBy?: string
  verifiedAt?: string
  createdAt: string
  updatedAt: string
  documents: string[]
}

interface EmissionStats {
  totalRecords: number
  totalEmissions: number
  verifiedEmissions: number
  pendingVerification: number
  averageEmissionPerProject: number
  topEmissionTypes: Array<{ type: string; amount: number }>
}

export default function EmissionsPage() {
  const [emissions, setEmissions] = useState<EmissionRecord[]>([])
  const [stats, setStats] = useState<EmissionStats>({
    totalRecords: 0,
    totalEmissions: 0,
    verifiedEmissions: 0,
    pendingVerification: 0,
    averageEmissionPerProject: 0,
    topEmissionTypes: []
  })
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')

  useEffect(() => {
    const fetchEmissionsData = async () => {
      try {
        setIsLoading(true)
        
        // Fetch emissions reports from backend
        const reportsResponse = await apiService.getEmissionsReports()
        console.log('Emissions reports response:', reportsResponse)
        
        // Transform backend data to match frontend interface
        const transformedEmissions: EmissionRecord[] = reportsResponse.data?.map((report: Record<string, unknown>) => ({
          id: String(report.id || ''),
          projectId: String(report.companyId || 'Unknown'),
          projectName: `Company Report ${report.id}`,
          methodology: String(report.calculationMethodology || 'Unknown'),
          country: 'Global',
          region: 'Multiple',
          emissionType: 'CO2' as const,
          amount: Number(report.totalEmissions || 0),
          unit: 'tCO2e',
          measurementPeriod: `${report.reportingPeriodStart} to ${report.reportingPeriodEnd}`,
          verificationStatus: String(report.verificationStatus || 'PENDING') as 'PENDING' | 'VERIFIED' | 'REJECTED',
          verifiedBy: report.verifiedBy ? String(report.verifiedBy) : undefined,
          verifiedAt: report.verificationNotes ? String(report.verificationNotes) : undefined,
          createdAt: String(report.submissionDate || ''),
          updatedAt: String(report.submissionDate || ''),
          documents: Array.isArray(report.supportingDocuments) ? report.supportingDocuments.map(String) : []
        })) || []

        // Fetch analytics for stats
        const analyticsResponse = await apiService.getEmissionsAnalytics()
        console.log('Emissions analytics response:', analyticsResponse)
        
        const analytics = analyticsResponse.data || {}
        const transformedStats: EmissionStats = {
          totalRecords: transformedEmissions.length,
          totalEmissions: analytics.totalEmissions || 0,
          verifiedEmissions: analytics.verifiedEmissions || 0,
          pendingVerification: analytics.pendingVerification || 0,
          averageEmissionPerProject: analytics.averageEmissionPerProject || 0,
          topEmissionTypes: analytics.topEmissionTypes || []
        }

        setEmissions(transformedEmissions)
        setStats(transformedStats)
      } catch (error) {
        console.error('Error fetching emissions data:', error)
        // Fallback to empty data on error
        setEmissions([])
        setStats({
          totalRecords: 0,
          totalEmissions: 0,
          verifiedEmissions: 0,
          pendingVerification: 0,
          averageEmissionPerProject: 0,
          topEmissionTypes: []
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchEmissionsData()
  }, [])

  const filteredEmissions = emissions.filter(emission => {
    const matchesSearch = emission.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emission.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         emission.methodology.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = filterStatus === 'all' || emission.verificationStatus === filterStatus
    const matchesType = filterType === 'all' || emission.emissionType === filterType
    
    return matchesSearch && matchesStatus && matchesType
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED': return 'bg-green-100 text-green-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getEmissionTypeColor = (type: string) => {
    switch (type) {
      case 'CO2': return 'bg-blue-100 text-blue-800'
      case 'CH4': return 'bg-orange-100 text-orange-800'
      case 'N2O': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading emissions data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Emissions Management</h1>
          <p className="text-muted-foreground mt-2">
            Track and manage carbon emission records across all projects
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/emissions/submit">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Submit Emission Record
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.totalRecords || 0).toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Emissions</CardTitle>
            <Factory className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.totalEmissions || 0).toLocaleString()} tCO2e</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Emissions</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.verifiedEmissions || 0).toLocaleString()} tCO2e</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verification</CardTitle>
            <Calendar className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.pendingVerification || 0).toLocaleString()} tCO2e</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search projects, countries, methodologies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="all">All Statuses</option>
              <option value="VERIFIED">Verified</option>
              <option value="PENDING">Pending</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select 
              value={filterType} 
              onChange={(e) => setFilterType(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="all">All Types</option>
              <option value="CO2">CO2</option>
              <option value="CH4">CH4</option>
              <option value="N2O">N2O</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Emissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Emission Records</CardTitle>
          <CardDescription>
            {filteredEmissions.length} of {emissions.length} records
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Methodology</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Emission Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEmissions.map((emission) => (
                  <TableRow key={emission.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{emission.projectName}</div>
                        <div className="text-sm text-muted-foreground">{emission.projectId}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{emission.methodology}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{emission.country}, {emission.region}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getEmissionTypeColor(emission.emissionType)}>
                        {emission.emissionType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{(emission.amount || 0).toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">{emission.unit}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{emission.measurementPeriod}</div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(emission.verificationStatus)}>
                        {emission.verificationStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Mobile View */}
      <div className="md:hidden space-y-4 mt-6">
        {filteredEmissions.map((emission) => (
          <Card key={emission.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{emission.projectName}</CardTitle>
                <Badge className={getStatusColor(emission.verificationStatus)}>
                  {emission.verificationStatus}
                </Badge>
              </div>
              <CardDescription>{emission.projectId}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium">Methodology</div>
                  <div className="text-muted-foreground">{emission.methodology}</div>
                </div>
                <div>
                  <div className="font-medium">Location</div>
                  <div className="text-muted-foreground">{emission.country}, {emission.region}</div>
                </div>
                <div>
                  <div className="font-medium">Emission Type</div>
                  <Badge className={getEmissionTypeColor(emission.emissionType)}>
                    {emission.emissionType}
                  </Badge>
                </div>
                <div>
                  <div className="font-medium">Amount</div>
                  <div className="text-muted-foreground">{(emission.amount || 0).toLocaleString()} {emission.unit}</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="text-sm text-muted-foreground">
                  {emission.measurementPeriod}
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
