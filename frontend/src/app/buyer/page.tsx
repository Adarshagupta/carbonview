'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  ShoppingCart, 
  Search, 
  Filter, 
  Calendar, 
  FileText, 
  CheckCircle, 
  Clock,
  User,
  MapPin,
  Recycle,
  TrendingUp,
  DollarSign,
  Award,
  Coins,
  Leaf
} from 'lucide-react'
import Link from 'next/link'
import { api, endpoints } from '@/lib/api'

interface MarketplaceListing {
  id: string
  sellerId: string
  sellerName: string
  tokenId: string
  projectName: string
  projectDescription: string
  methodology: string
  country: string
  vintage: string
  amount: number
  pricePerCredit: number
  totalPrice: number
  listingType: 'FIXED_PRICE' | 'AUCTION' | 'BID_TO_EARN'
  status: 'ACTIVE' | 'SOLD' | 'CANCELLED' | 'EXPIRED'
  startTime: string
  endTime?: string
  reservePrice?: number
  highestBid?: number
  bidCount?: number
  createdAt: string
}

interface Purchase {
  id: string
  listingId: string
  projectName: string
  creditsPurchased: number
  pricePerCredit: number
  totalAmount: number
  purchaseDate: string
  status: 'COMPLETED' | 'PENDING' | 'FAILED'
  sellerName: string
}

interface RetirementRequest {
  id: string
  tokenId: string
  projectName: string
  methodology: string
  country: string
  vintage: string
  creditsToRetire: number
  retirementReason: string
  certificateUri?: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED'
  createdAt: string
  updatedAt: string
}

interface BuyerStats {
  totalPurchases: number
  totalCreditsPurchased: number
  totalAmountSpent: number
  activeListings: number
  totalRetirements: number
  pendingRetirements: number
  completedRetirements: number
  averagePurchasePrice: number
}

export default function CompanyBuyerDashboard() {
  const { user, isAuthenticated } = useAuthStore()
  const [listings, setListings] = useState<MarketplaceListing[]>([])
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [retirements, setRetirements] = useState<RetirementRequest[]>([])
  const [stats, setStats] = useState<BuyerStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [listingsRes, retirementRes, statsRes] = await Promise.allSettled([
          api.get(endpoints.marketplace.listings),
          api.get(endpoints.retirement.requests),
          api.get(endpoints.marketplace.stats)
        ])

        if (listingsRes.status === 'fulfilled') {
          setListings(listingsRes.value.data.data?.listings || [])
        }

        if (retirementRes.status === 'fulfilled') {
          setRetirements(retirementRes.value.data.data?.requests || [])
        }

        if (statsRes.status === 'fulfilled') {
          const marketplaceStats = statsRes.value.data.data
          setStats({
            totalPurchases: 0, // Would need separate endpoint
            totalCreditsPurchased: 0, // Would need separate endpoint
            totalAmountSpent: 0, // Would need separate endpoint
            activeListings: marketplaceStats?.activeListings || 0,
            totalRetirements: retirementRes.status === 'fulfilled' ? retirementRes.value.data.data?.totalRetirements || 0 : 0,
            pendingRetirements: retirementRes.status === 'fulfilled' ? retirementRes.value.data.data?.pendingRetirements || 0 : 0,
            completedRetirements: retirementRes.status === 'fulfilled' ? retirementRes.value.data.data?.completedRetirements || 0 : 0,
            averagePurchasePrice: marketplaceStats?.averagePrice || 0
          })
        }
      } catch (error) {
        console.error('Error fetching buyer data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.projectDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.methodology.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || listing.listingType === categoryFilter
    return matchesSearch && matchesCategory && listing.status === 'ACTIVE'
  })

  const getListingTypeColor = (type: string) => {
    switch (type) {
      case 'AUCTION': return 'text-purple-600 bg-purple-100'
      case 'BID_TO_EARN': return 'text-blue-600 bg-blue-100'
      default: return 'text-green-600 bg-green-100'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'text-green-600 bg-green-100'
      case 'APPROVED': return 'text-blue-600 bg-blue-100'
      case 'PENDING': return 'text-yellow-600 bg-yellow-100'
      case 'REJECTED': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (!isAuthenticated || user?.role !== 'COMPANY_BUYER') {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          This dashboard is only available for Company Buyers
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
          <h1 className="text-3xl font-bold">Company Buyer Dashboard</h1>
          <p className="text-muted-foreground">
            Purchase carbon credits and manage retirement
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <ShoppingCart className="h-8 w-8 text-blue-600" />
          <span className="text-lg font-medium">Company Buyer</span>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Listings</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeListings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Retirements</CardTitle>
              <Recycle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRetirements}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Retirements</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingRetirements}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Market Price</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(stats.averagePurchasePrice || 0).toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Marketplace Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <ShoppingCart className="h-5 w-5" />
            <span>Available Carbon Credits</span>
          </CardTitle>
          <CardDescription>
            Browse and purchase carbon credits from verified projects
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search carbon credits..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full h-10 px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">All Types</option>
                <option value="FIXED_PRICE">Fixed Price</option>
                <option value="AUCTION">Auction</option>
                <option value="BID_TO_EARN">Bid to Earn</option>
              </select>
            </div>
          </div>

          {/* Listings Grid */}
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
            ) : filteredListings.length > 0 ? (
              filteredListings.slice(0, 6).map((listing) => (
                <Card key={listing.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{listing.projectName}</CardTitle>
                        <CardDescription className="mt-1">
                          {listing.methodology} • {listing.country} • {listing.vintage}
                        </CardDescription>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getListingTypeColor(listing.listingType)}`}>
                        {listing.listingType.replace('_', ' ')}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {listing.projectDescription}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <div className="font-medium">Credits</div>
                        <div className="text-muted-foreground">
                          {(listing.amount || 0).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="font-medium">Price</div>
                        <div className="text-muted-foreground">
                          ${listing.pricePerCredit}/credit
                        </div>
                      </div>
                    </div>

                    {listing.listingType === 'AUCTION' && (
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <div className="font-medium">Highest Bid</div>
                          <div className="text-muted-foreground">
                            ${(listing.highestBid || 0).toLocaleString() || 'No bids'}
                          </div>
                        </div>
                        <div>
                          <div className="font-medium">Bids</div>
                          <div className="text-muted-foreground">
                            {listing.bidCount || 0}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="text-lg font-bold">
                        ${(listing.totalPrice || 0).toLocaleString()}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                        <Button size="sm">
                          {listing.listingType === 'FIXED_PRICE' ? 'Buy Now' : 'Place Bid'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No carbon credits available</h3>
                <p className="text-muted-foreground mb-4">
                  {searchTerm || categoryFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria'
                    : 'No carbon credits are currently available for purchase'
                  }
                </p>
              </div>
            )}
          </div>

          <div className="text-center mt-6">
            <Link href="/marketplace">
              <Button variant="outline">
                View All Listings
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* My Retirements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Recycle className="h-5 w-5" />
            <span>My Retirement Requests</span>
          </CardTitle>
          <CardDescription>
            Track your carbon credit retirement requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {retirements.slice(0, 5).map((retirement) => (
              <div key={retirement.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{retirement.projectName}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(retirement.status)}`}>
                      {retirement.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {(retirement.creditsToRetire || 0).toLocaleString()} credits • {retirement.methodology} • {retirement.country}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Reason: {retirement.retirementReason}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                  {retirement.certificateUri && (
                    <Button size="sm">
                      <Award className="h-3 w-3 mr-1" />
                      Certificate
                    </Button>
                  )}
                </div>
              </div>
            ))}
            {retirements.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No retirement requests yet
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
            Common buyer tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/marketplace">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <ShoppingCart className="h-6 w-6" />
                <span>Browse Marketplace</span>
              </Button>
            </Link>
            <Link href="/marketplace/my-purchases">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Coins className="h-6 w-6" />
                <span>My Purchases</span>
              </Button>
            </Link>
            <Link href="/retirement/submit">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Recycle className="h-6 w-6" />
                <span>Retire Credits</span>
              </Button>
            </Link>
            <Link href="/retirement/my-retirements">
              <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                <Award className="h-6 w-6" />
                <span>My Certificates</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
