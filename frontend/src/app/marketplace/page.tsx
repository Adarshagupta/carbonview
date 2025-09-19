'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { apiService } from '@/lib/api-service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
  ShoppingCart, 
  Plus, 
  Search, 
  DollarSign, 
  TrendingUp,
  Clock,
  CheckCircle,
  Edit,
  Trash2,
  Eye,
  Gavel,
  CreditCard,
  Leaf
} from 'lucide-react'
import Link from 'next/link'

interface Listing {
  id: string
  projectName: string
  methodology: string
  country: string
  vintage: string
  amount: number
  pricePerCredit: number
  totalPrice: number
  listingType: 'FIXED_PRICE' | 'AUCTION'
  status: 'ACTIVE' | 'SOLD' | 'CANCELLED' | 'EXPIRED'
  sellerId: string
  sellerName: string
  highestBid?: number
  bidCount?: number
  endDate?: string
  createdAt: string
  updatedAt: string
}

interface MarketplaceStats {
  totalListings: number
  activeListings: number
  soldListings: number
  totalVolume: number
  averagePrice: number
  totalCredits: number
}

export default function MarketplacePage() {
  const { user, isAuthenticated } = useAuthStore()
  const [listings, setListings] = useState<Listing[]>([])
  const [stats, setStats] = useState<MarketplaceStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [, setSelectedListing] = useState<Listing | null>(null)
  const [bidAmount, setBidAmount] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [listingsRes, statsRes] = await Promise.allSettled([
        apiService.getListings(),
        apiService.getMarketplaceStats()
      ])

      if (listingsRes.status === 'fulfilled') {
        setListings(listingsRes.value.data?.listings || [])
      }

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value.data || {
          totalListings: 0,
          activeListings: 0,
          soldListings: 0,
          totalVolume: 0,
          averagePrice: 0,
          totalCredits: 0
        })
      }
    } catch (error) {
      console.error('Error fetching marketplace data:', error)
      setError('Failed to load marketplace data')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredListings = listings.filter(listing => {
    const matchesSearch = (listing.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                         (listing.methodology?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                         (listing.country?.toLowerCase().includes(searchTerm.toLowerCase()) || false)
    const matchesType = typeFilter === 'all' || listing.listingType === typeFilter
    const matchesStatus = statusFilter === 'all' || listing.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'SOLD': return 'bg-blue-100 text-blue-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      case 'EXPIRED': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'FIXED_PRICE': return 'bg-blue-100 text-blue-800'
      case 'AUCTION': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handlePlaceBid = async (listingId: string) => {
    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      setError('Please enter a valid bid amount')
      return
    }

    setIsSubmitting(true)
    try {
      await apiService.placeBid(listingId, { amount: parseFloat(bidAmount), quantity: 1 })
      setSuccess('Bid placed successfully!')
      setBidAmount('')
      fetchData()
    } catch {
      setError('Failed to place bid')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePurchase = async (listingId: string) => {
    setIsSubmitting(true)
    try {
      await apiService.purchaseListing(listingId, { quantity: 1 })
      setSuccess('Purchase completed successfully!')
      fetchData()
    } catch {
      setError('Failed to complete purchase')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteListing = async (listingId: string) => {
    try {
      await apiService.deleteListing(listingId)
      setSuccess('Listing deleted successfully')
      fetchData()
    } catch {
      setError('Failed to delete listing')
    }
  }

  // Remove authentication requirement for browsing marketplace
  // Users can view listings but need to login to purchase/bid

  return (
    <div className="space-y-8">
      {/* Public Access Banner */}
      {!isAuthenticated && (
        <Alert className="border-primary/20 bg-primary/5">
          <Leaf className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                Welcome to the Carbon Credit Marketplace! Browse available credits and{' '}
                <Link href="/register" className="font-medium text-primary hover:underline">
                  register
                </Link>{' '}
                to start trading.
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
          <h1 className="text-3xl font-bold">Carbon Credit Marketplace</h1>
          <p className="text-muted-foreground">
            Buy and sell carbon credits from verified projects
          </p>
        </div>
        {isAuthenticated ? (
          <Link href="/marketplace/create">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Listing
            </Button>
          </Link>
        ) : (
          <Link href="/login">
            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Login to Create Listing
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalListings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <Clock className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeListings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sold</CardTitle>
              <CheckCircle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.soldListings}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(stats.totalVolume || 0).toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Price</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${(stats.averagePrice || 0).toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
              <Leaf className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats.totalCredits || 0).toLocaleString()}</div>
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
                  placeholder="Search listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="FIXED_PRICE">Fixed Price</SelectItem>
                  <SelectItem value="AUCTION">Auction</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-full sm:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="SOLD">Sold</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Listings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Available Listings</CardTitle>
          <CardDescription>
            {filteredListings.length} listing(s) found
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
                  <TableHead>Price</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredListings.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{listing.projectName}</div>
                        <div className="text-sm text-muted-foreground">
                          {listing.methodology} • {listing.country} • {listing.vintage}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{(listing.amount || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">${(listing.pricePerCredit || 0).toFixed(2)}</div>
                        <div className="text-sm text-muted-foreground">
                          Total: ${(listing.totalPrice || 0).toLocaleString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(listing.listingType)}>
                        {listing.listingType.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(listing.status)}>
                        {listing.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{listing.sellerName}</TableCell>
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
                              <DialogTitle>{listing.projectName}</DialogTitle>
                              <DialogDescription>
                                Listing Details
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Methodology</Label>
                                  <p className="text-sm">{listing.methodology}</p>
                                </div>
                                <div>
                                  <Label>Country</Label>
                                  <p className="text-sm">{listing.country}</p>
                                </div>
                                <div>
                                  <Label>Vintage</Label>
                                  <p className="text-sm">{listing.vintage}</p>
                                </div>
                                <div>
                                  <Label>Credits</Label>
                                  <p className="text-sm">{(listing.amount || 0).toLocaleString()}</p>
                                </div>
                                <div>
                                  <Label>Price per Credit</Label>
                                  <p className="text-sm">${(listing.pricePerCredit || 0).toFixed(2)}</p>
                                </div>
                                <div>
                                  <Label>Total Price</Label>
                                  <p className="text-sm">${(listing.totalPrice || 0).toLocaleString()}</p>
                                </div>
                              </div>
                              
                              {listing.listingType === 'AUCTION' && (
                                <div className="space-y-2">
                                  <Label>Current Highest Bid</Label>
                                  <p className="text-sm">
                                    ${listing.highestBid?.toLocaleString() || 'No bids yet'}
                                  </p>
                                  <Label>Number of Bids</Label>
                                  <p className="text-sm">{listing.bidCount || 0}</p>
                                  {listing.endDate && (
                                    <>
                                      <Label>Auction Ends</Label>
                                      <p className="text-sm">
                                        {new Date(listing.endDate).toLocaleString()}
                                      </p>
                                    </>
                                  )}
                                </div>
                              )}

                              {listing.status === 'ACTIVE' && (
                                <div className="space-y-4">
                                  {!isAuthenticated ? (
                                    <div className="text-center space-y-3">
                                      <p className="text-sm text-muted-foreground">
                                        Please log in to {listing.listingType === 'AUCTION' ? 'place bids' : 'purchase credits'}
                                      </p>
                                      <Link href="/login">
                                        <Button className="w-full">
                                          <CreditCard className="h-4 w-4 mr-2" />
                                          Login to {listing.listingType === 'AUCTION' ? 'Bid' : 'Purchase'}
                                        </Button>
                                      </Link>
                                    </div>
                                  ) : listing.listingType === 'AUCTION' ? (
                                    <div className="space-y-2">
                                      <Label htmlFor="bid-amount">Place Bid</Label>
                                      <div className="flex space-x-2">
                                        <Input
                                          id="bid-amount"
                                          type="number"
                                          placeholder="Enter bid amount"
                                          value={bidAmount}
                                          onChange={(e) => setBidAmount(e.target.value)}
                                        />
                                        <Button
                                          onClick={() => handlePlaceBid(listing.id)}
                                          disabled={isSubmitting}
                                        >
                                          <Gavel className="h-4 w-4 mr-2" />
                                          Bid
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <Button
                                      onClick={() => handlePurchase(listing.id)}
                                      disabled={isSubmitting}
                                      className="w-full"
                                    >
                                      <CreditCard className="h-4 w-4 mr-2" />
                                      Buy Now
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>

                        {listing.status === 'ACTIVE' && (
                          <>
                            {!isAuthenticated ? (
                              <Link href="/login">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  title="Login to purchase"
                                >
                                  <CreditCard className="h-4 w-4" />
                                </Button>
                              </Link>
                            ) : user?.role === 'COMPANY_BUYER' ? (
                              <>
                                {listing.listingType === 'FIXED_PRICE' ? (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePurchase(listing.id)}
                                    disabled={isSubmitting}
                                  >
                                    <CreditCard className="h-4 w-4" />
                                  </Button>
                                ) : (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedListing(listing)
                                      setBidAmount('')
                                    }}
                                    disabled={isSubmitting}
                                  >
                                    <Gavel className="h-4 w-4" />
                                  </Button>
                                )}
                              </>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled
                                title={`Only Company Buyers can ${listing.listingType === 'AUCTION' ? 'bid on' : 'purchase'} listings`}
                              >
                                {listing.listingType === 'AUCTION' ? (
                                  <Gavel className="h-4 w-4" />
                                ) : (
                                  <CreditCard className="h-4 w-4" />
                                )}
                              </Button>
                            )}
                          </>
                        )}

                        {user?.role === 'PROJECT_DEVELOPER' && listing.sellerId === user.id && (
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
                                  <AlertDialogTitle>Delete Listing</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this listing? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteListing(listing.id)}
                                  >
                                    Delete Listing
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