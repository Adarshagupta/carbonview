'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { apiService } from '@/lib/api-service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  RefreshCw, 
  Zap, 
  Flame, 
  CheckCircle,
  Eye,
  Coins,
  Wallet,
  Activity,
  Server,
  Database,
} from 'lucide-react'

interface BlockchainStatus {
  isConnected: boolean
  networkId: string
  chainId: string
  blockNumber: number
  gasPrice: string
  provider: string
  contractAddress: string
  lastUpdate: string
}

interface Transaction {
  id: string
  hash: string
  type: 'MINT' | 'BURN' | 'TRANSFER'
  amount: number
  from: string
  to: string
  status: 'PENDING' | 'CONFIRMED' | 'FAILED'
  gasUsed: string
  gasPrice: string
  timestamp: string
  blockNumber: number
}

export default function BlockchainPage() {
  const { user, isAuthenticated } = useAuthStore()
  const [status, setStatus] = useState<BlockchainStatus | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [balance, setBalance] = useState<string>('0')
  const [isLoading, setIsLoading] = useState(true)
  const [isTesting, setIsTesting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [testAmount, setTestAmount] = useState('')
  const [testAddress, setTestAddress] = useState('')

  const fetchData = useCallback(async () => {
    try {
      const [statusRes, transactionsRes] = await Promise.allSettled([
        apiService.getBlockchainStatus(),
        apiService.getBlockchainTransactions()
      ])

      if (statusRes.status === 'fulfilled') {
        setStatus(statusRes.value.data || {
          isConnected: false,
          networkId: 'unknown',
          chainId: 'unknown',
          blockNumber: 0,
          gasPrice: '0',
          provider: 'unknown',
          contractAddress: 'unknown',
          lastUpdate: new Date().toISOString()
        })
      }

      if (transactionsRes.status === 'fulfilled') {
        setTransactions(transactionsRes.value.data?.transactions || [])
      }

      // Get balance if user has wallet address
      if (user?.walletAddress) {
        try {
          const balanceRes = await apiService.getBlockchainBalance(user.walletAddress)
          setBalance(balanceRes.data?.balance || '0')
        } catch (error) {
          console.error('Error fetching balance:', error)
        }
      }
    } catch (error) {
      console.error('Error fetching blockchain data:', error)
      setError('Failed to load blockchain data')
    } finally {
      setIsLoading(false)
    }
  }, [user?.walletAddress])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleTestMint = async () => {
    if (!testAmount || parseFloat(testAmount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    setIsTesting(true)
    try {
      const response = await apiService.testMint({
        amount: parseFloat(testAmount),
        to: testAddress || user?.walletAddress || '0x0000000000000000000000000000000000000000'
      })
      
      if (response.success) {
        setSuccess('Test mint completed successfully!')
        setTestAmount('')
        setTestAddress('')
        fetchData()
      } else {
        throw new Error(response.message || 'Test mint failed')
      }
    } catch (error) {
      setError('Failed to execute test mint')
    } finally {
      setIsTesting(false)
    }
  }

  const handleTestBurn = async () => {
    if (!testAmount || parseFloat(testAmount) <= 0) {
      setError('Please enter a valid amount')
      return
    }

    setIsTesting(true)
    try {
      const response = await apiService.testBurn({
        amount: parseFloat(testAmount),
        from: testAddress || user?.walletAddress || '0x0000000000000000000000000000000000000000'
      })
      
      if (response.success) {
        setSuccess('Test burn completed successfully!')
        setTestAmount('')
        setTestAddress('')
        fetchData()
      } else {
        throw new Error(response.message || 'Test burn failed')
      }
    } catch (error) {
      setError('Failed to execute test burn')
    } finally {
      setIsTesting(false)
    }
  }

  const getStatusColor = (isConnected: boolean) => {
    return isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
  }

  const getTransactionStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'FAILED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'MINT': return 'bg-blue-100 text-blue-800'
      case 'BURN': return 'bg-red-100 text-red-800'
      case 'TRANSFER': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          Please log in to access blockchain features
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Blockchain Integration</h1>
          <p className="text-muted-foreground">
            Monitor blockchain status and test carbon credit tokenization
          </p>
        </div>
        <Button onClick={fetchData} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Blockchain Status */}
      {status && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Connection Status</CardTitle>
              <Server className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(status.isConnected)}>
                  {status.isConnected ? 'Connected' : 'Disconnected'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Network</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status.networkId}</div>
              <p className="text-xs text-muted-foreground">Chain ID: {status.chainId}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Block Number</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(status.blockNumber || 0).toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Gas Price</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status.gasPrice} Gwei</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contract Information */}
      {status && (
        <Card>
          <CardHeader>
            <CardTitle>Contract Information</CardTitle>
            <CardDescription>
              Smart contract details and configuration
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Provider</Label>
                <p className="text-sm font-mono">{status.provider}</p>
              </div>
              <div>
                <Label>Contract Address</Label>
                <p className="text-sm font-mono">{status.contractAddress}</p>
              </div>
              <div>
                <Label>Last Update</Label>
                <p className="text-sm">{new Date(status.lastUpdate).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* User Balance */}
      {user?.walletAddress && (
        <Card>
          <CardHeader>
            <CardTitle>Your Wallet Balance</CardTitle>
            <CardDescription>
              Carbon credit tokens in your wallet
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Wallet className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-mono">{user.walletAddress}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Coins className="h-5 w-5 text-green-600" />
                <span className="text-2xl font-bold">{balance} CC</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Functions */}
      <Card>
        <CardHeader>
          <CardTitle>Test Functions</CardTitle>
          <CardDescription>
            Test mint and burn functions for carbon credit tokens
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="test-amount">Amount</Label>
                <Input
                  id="test-amount"
                  type="number"
                  placeholder="100"
                  value={testAmount}
                  onChange={(e) => setTestAmount(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="test-address">Address (optional)</Label>
                <Input
                  id="test-address"
                  placeholder="0x..."
                  value={testAddress}
                  onChange={(e) => setTestAddress(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-4">
              <Button
                onClick={handleTestMint}
                disabled={isTesting || !testAmount}
                className="w-full"
              >
                <Coins className="h-4 w-4 mr-2" />
                Test Mint
              </Button>
              <Button
                onClick={handleTestBurn}
                disabled={isTesting || !testAmount}
                variant="destructive"
                className="w-full"
              >
                <Flame className="h-4 w-4 mr-2" />
                Test Burn
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
            Latest blockchain transactions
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
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Block</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <Badge className={getTransactionTypeColor(tx.type)}>
                        {tx.type}
                      </Badge>
                    </TableCell>
                    <TableCell>{(tx.amount || 0).toLocaleString()} CC</TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">
                        {tx.from.slice(0, 6)}...{tx.from.slice(-4)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">
                        {tx.to.slice(0, 6)}...{tx.to.slice(-4)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getTransactionStatusColor(tx.status)}>
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{(tx.blockNumber || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Transaction Details</DialogTitle>
                            <DialogDescription>
                              Transaction Hash: {tx.hash}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>Type</Label>
                                <p className="text-sm">{tx.type}</p>
                              </div>
                              <div>
                                <Label>Amount</Label>
                                <p className="text-sm">{(tx.amount || 0).toLocaleString()} CC</p>
                              </div>
                              <div>
                                <Label>Gas Used</Label>
                                <p className="text-sm">{tx.gasUsed}</p>
                              </div>
                              <div>
                                <Label>Gas Price</Label>
                                <p className="text-sm">{tx.gasPrice} Gwei</p>
                              </div>
                              <div>
                                <Label>From</Label>
                                <p className="text-sm font-mono">{tx.from}</p>
                              </div>
                              <div>
                                <Label>To</Label>
                                <p className="text-sm font-mono">{tx.to}</p>
                              </div>
                              <div>
                                <Label>Block Number</Label>
                                <p className="text-sm">{(tx.blockNumber || 0).toLocaleString()}</p>
                              </div>
                              <div>
                                <Label>Timestamp</Label>
                                <p className="text-sm">{new Date(tx.timestamp).toLocaleString()}</p>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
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