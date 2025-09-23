import { api } from './api'

// API Types
interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  role: string
  companyDetails?: {
    companyName: string
    businessType: string
  }
}

interface ProjectData {
  title: string
  description: string
  location: string
  methodology: string
  estimatedCredits: number
  startDate: string
  endDate: string
  documents?: File[]
}

interface ListingData {
  projectId: string
  quantity: number
  pricePerCredit: number
  description?: string
}

interface BidData {
  amount: number
  quantity: number
  message?: string
}

interface PurchaseData {
  quantity: number
  paymentMethod?: string
}

interface VerificationRequestData {
  type: 'KYC' | 'KYB'
  documents: File[]
  additionalInfo?: string
}

interface TokenizationRequestData {
  projectId: string
  quantity: number
  metadata?: Record<string, unknown>
}

interface EmissionData {
  projectId: string
  period: string
  amount: number
  methodology: string
  documents?: File[]
}

interface RetirementData {
  creditIds: string[]
  reason: string
  beneficiary?: string
}

interface AuditData {
  projectId: string
  auditType: string
  findings: string
  recommendations?: string
  documents?: File[]
}

interface QueryParams {
  page?: number
  limit?: number
  search?: string
  status?: string
  type?: string
  [key: string]: unknown
}

// Complete API endpoints based on backend controllers
export const endpoints = {
  // Health
  health: '/health',
  
  // Auth
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    profile: '/auth/profile',
    logout: '/auth/logout',
  },
  
  // Users
  users: {
    list: '/users',
    stats: '/users/stats',
    profile: '/users/profile',
    update: '/users/profile',
    delete: '/users/:id',
    verify: '/users/:id/verify',
    suspend: '/users/:id/suspend',
    activate: '/users/:id/activate',
  },
  
  // Registry
  registry: {
    projects: '/registry/projects',
    stats: '/registry/stats',
    submit: '/registry/submit',
    update: '/registry/projects/:id',
    delete: '/registry/projects/:id',
    approve: '/registry/projects/:id/approve',
    reject: '/registry/projects/:id/reject',
  },
  
  // Marketplace
  marketplace: {
    listings: '/marketplace/listings',
    stats: '/marketplace/stats',
    create: '/marketplace/listings',
    update: '/marketplace/listings/:id',
    delete: '/marketplace/listings/:id',
    bid: '/marketplace/listings/:id/bid',
    purchase: '/marketplace/listings/:id/purchase',
    myListings: '/marketplace/my-listings',
    myPurchases: '/marketplace/my-purchases',
  },
  
  // Verification
  verification: {
    requests: '/verification/requests',
    stats: '/verification/stats',
    submit: '/verification/submit',
    update: '/verification/requests/:id',
    approve: '/verification/requests/:id/approve',
    reject: '/verification/requests/:id/reject',
    complete: '/verification/requests/:id/complete',
  },
  
  // Tokenization
  tokenization: {
    requests: '/tokenization/requests',
    stats: '/tokenization/stats',
    submit: '/tokenization/submit',
    update: '/tokenization/requests/:id',
    approve: '/tokenization/requests/:id/approve',
    reject: '/tokenization/requests/:id/reject',
    complete: '/tokenization/requests/:id/complete',
  },
  
  // Emissions
  emissions: {
    calculate: '/emissions/calculate',
    reports: '/emissions/reports',
    getReports: '/emissions/reports',
    getReport: '/emissions/reports/:id',
    updateReport: '/emissions/reports/:id',
    verifyReport: '/emissions/reports/:id/verify',
    factors: '/emissions/factors',
    analytics: '/emissions/analytics',
  },
  
  // Retirement
  retirement: {
    requests: '/retirement/requests',
    stats: '/retirement/stats',
    submit: '/retirement/submit',
    update: '/retirement/requests/:id',
    approve: '/retirement/requests/:id/approve',
    reject: '/retirement/requests/:id/reject',
    complete: '/retirement/requests/:id/complete',
    verify: '/retirement/requests/:id/verify',
  },
  
  // Audits
  audits: {
    requests: '/audits/requests',
    stats: '/audits/stats',
    submit: '/audits/submit',
    update: '/audits/requests/:id',
    complete: '/audits/requests/:id/complete',
    findings: '/audits/requests/:id/findings',
  },
  
  // Certificates
  certificates: {
    templates: '/certificates/templates',
    stats: '/certificates/stats',
    generate: '/certificates/generate',
    download: '/certificates/:id/download',
    verify: '/certificates/:id/verify',
  },
  
  // Blockchain
  blockchain: {
    status: '/blockchain/status',
    testMint: '/blockchain/test-mint',
    testBurn: '/blockchain/test-burn',
    balance: '/blockchain/balance',
    transactions: '/blockchain/transactions',
  },
}

// API Service Functions
export const apiService = {
  // Health
  async getHealth() {
    const response = await api.get(endpoints.health)
    return response.data
  },

  // Auth
  async login(email: string, password: string) {
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('API Service: Making login request to:', endpoints.auth.login)
      console.log('API Service: Request data:', { email, password: '***' })
    }
    
    try {
      const response = await api.post(endpoints.auth.login, { email, password })
      
      if (process.env.NODE_ENV === 'development') {
        console.log('API Service: Login response received:', response.data)
      }
      
      return response.data
    } catch (error) {
      // Only log detailed errors in development
      if (process.env.NODE_ENV === 'development') {
        console.error('API Service: Login request failed:', error)
        if (error && typeof error === 'object' && 'response' in error) {
          const axiosError = error as { response?: { data?: unknown; status?: number } }
          console.error('API Service: Error response:', axiosError.response?.data)
          console.error('API Service: Error status:', axiosError.response?.status)
        }
      }
      throw error
    }
  },

  async register(userData: RegisterData) {
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('API Service: Making register request to:', endpoints.auth.register)
      console.log('API Service: Request data:', userData)
    }
    
    try {
      const response = await api.post(endpoints.auth.register, userData)
      
      if (process.env.NODE_ENV === 'development') {
        console.log('API Service: Register response received:', response.data)
      }
      
      return response.data
    } catch (error) {
      // Only log detailed errors in development
      if (process.env.NODE_ENV === 'development') {
        console.error('API Service: Register request failed:', error)
      }
      throw error
    }
  },

  async getProfile() {
    const response = await api.get(endpoints.users.profile)
    return response.data
  },

  async logout() {
    const response = await api.post(endpoints.auth.logout)
    return response.data
  },

  // Users
  async getUsers(params?: QueryParams) {
    const response = await api.get(endpoints.users.list, { params })
    return response.data
  },

  async getUserStats() {
    const response = await api.get(endpoints.users.stats)
    return response.data
  },

  async updateUserProfile(data: Record<string, unknown>) {
    const response = await api.put(endpoints.users.update, data)
    return response.data
  },

  async deleteUser(id: string) {
    const response = await api.delete(endpoints.users.delete.replace(':id', id))
    return response.data
  },

  async verifyUser(id: string) {
    const response = await api.post(endpoints.users.verify.replace(':id', id))
    return response.data
  },

  async suspendUser(id: string) {
    const response = await api.post(endpoints.users.suspend.replace(':id', id))
    return response.data
  },

  async activateUser(id: string) {
    const response = await api.post(endpoints.users.activate.replace(':id', id))
    return response.data
  },

  // Registry
  async getProjects(params?: QueryParams) {
    const response = await api.get(endpoints.registry.projects, { params })
    return response.data
  },

  async getRegistryStats() {
    const response = await api.get(endpoints.registry.stats)
    return response.data
  },

  async submitProject(data: ProjectData) {
    const response = await api.post(endpoints.registry.submit, data)
    return response.data
  },

  async updateProject(id: string, data: Partial<ProjectData>) {
    const response = await api.put(endpoints.registry.update.replace(':id', id), data)
    return response.data
  },

  async deleteProject(id: string) {
    const response = await api.delete(endpoints.registry.delete.replace(':id', id))
    return response.data
  },

  async approveProject(id: string) {
    const response = await api.post(endpoints.registry.approve.replace(':id', id))
    return response.data
  },

  async rejectProject(id: string, reason?: string) {
    const response = await api.post(endpoints.registry.reject.replace(':id', id), { reason })
    return response.data
  },

  // Marketplace
  async getListings(params?: QueryParams) {
    const response = await api.get(endpoints.marketplace.listings, { params })
    return response.data
  },

  async getMarketplaceStats() {
    const response = await api.get(endpoints.marketplace.stats)
    return response.data
  },

  async createListing(data: ListingData) {
    const response = await api.post(endpoints.marketplace.create, data)
    return response.data
  },

  async updateListing(id: string, data: Partial<ListingData>) {
    const response = await api.put(endpoints.marketplace.update.replace(':id', id), data)
    return response.data
  },

  async deleteListing(id: string) {
    const response = await api.delete(endpoints.marketplace.delete.replace(':id', id))
    return response.data
  },

  async placeBid(id: string, data: BidData) {
    const response = await api.post(endpoints.marketplace.bid.replace(':id', id), data)
    return response.data
  },

  async purchaseListing(id: string, data: PurchaseData) {
    const response = await api.post(endpoints.marketplace.purchase.replace(':id', id), data)
    return response.data
  },

  async getMyListings() {
    const response = await api.get(endpoints.marketplace.myListings)
    return response.data
  },

  async getMyPurchases() {
    const response = await api.get(endpoints.marketplace.myPurchases)
    return response.data
  },

  // Verification
  async getVerificationRequests(params?: QueryParams) {
    const response = await api.get(endpoints.verification.requests, { params })
    return response.data
  },

  async getVerificationStats() {
    const response = await api.get(endpoints.verification.stats)
    return response.data
  },

  async submitVerificationRequest(data: VerificationRequestData) {
    const response = await api.post(endpoints.verification.submit, data)
    return response.data
  },

  async updateVerificationRequest(id: string, data: Partial<VerificationRequestData>) {
    const response = await api.put(endpoints.verification.update.replace(':id', id), data)
    return response.data
  },

  async approveVerificationRequest(id: string, data?: Record<string, unknown>) {
    const response = await api.post(endpoints.verification.approve.replace(':id', id), data)
    return response.data
  },

  async rejectVerificationRequest(id: string, reason?: string) {
    const response = await api.post(endpoints.verification.reject.replace(':id', id), { reason })
    return response.data
  },

  async completeVerificationRequest(id: string, data: Record<string, unknown>) {
    const response = await api.post(endpoints.verification.complete.replace(':id', id), data)
    return response.data
  },

  // Tokenization
  async getTokenizationRequests(params?: QueryParams) {
    const response = await api.get(endpoints.tokenization.requests, { params })
    return response.data
  },

  async getTokenizationStats() {
    const response = await api.get(endpoints.tokenization.stats)
    return response.data
  },

  async submitTokenizationRequest(data: TokenizationRequestData) {
    const response = await api.post(endpoints.tokenization.submit, data)
    return response.data
  },

  async updateTokenizationRequest(id: string, data: Partial<TokenizationRequestData>) {
    const response = await api.put(endpoints.tokenization.update.replace(':id', id), data)
    return response.data
  },

  async approveTokenizationRequest(id: string, data?: Record<string, unknown>) {
    const response = await api.post(endpoints.tokenization.approve.replace(':id', id), data)
    return response.data
  },

  async rejectTokenizationRequest(id: string, reason?: string) {
    const response = await api.post(endpoints.tokenization.reject.replace(':id', id), { reason })
    return response.data
  },

  async completeTokenizationRequest(id: string, data: Record<string, unknown>) {
    const response = await api.post(endpoints.tokenization.complete.replace(':id', id), data)
    return response.data
  },

  // Emissions
  async calculateEmissions(data: Record<string, unknown>) {
    const response = await api.post(endpoints.emissions.calculate, data)
    return response.data
  },

  async getEmissionsReports(params?: QueryParams) {
    const response = await api.get(endpoints.emissions.getReports, { params })
    return response.data
  },

  async getEmissionsReport(id: string) {
    const response = await api.get(endpoints.emissions.getReport.replace(':id', id))
    return response.data
  },

  async submitEmissionsReport(data: EmissionData) {
    const response = await api.post(endpoints.emissions.reports, data)
    return response.data
  },

  async updateEmissionsReport(id: string, data: Partial<EmissionData>) {
    const response = await api.put(endpoints.emissions.updateReport.replace(':id', id), data)
    return response.data
  },

  async verifyEmissionsReport(id: string, data?: Record<string, unknown>) {
    const response = await api.put(endpoints.emissions.verifyReport.replace(':id', id), data)
    return response.data
  },

  async getEmissionFactors(params?: QueryParams) {
    const response = await api.get(endpoints.emissions.factors, { params })
    return response.data
  },

  async getEmissionsAnalytics(params?: QueryParams) {
    const response = await api.get(endpoints.emissions.analytics, { params })
    return response.data
  },

  // Retirement
  async getRetirementRequests(params?: QueryParams) {
    const response = await api.get(endpoints.retirement.requests, { params })
    return response.data
  },

  async getRetirementStats() {
    const response = await api.get(endpoints.retirement.stats)
    return response.data
  },

  async submitRetirementRequest(data: RetirementData) {
    const response = await api.post(endpoints.retirement.submit, data)
    return response.data
  },

  async updateRetirementRequest(id: string, data: Partial<RetirementData>) {
    const response = await api.put(endpoints.retirement.update.replace(':id', id), data)
    return response.data
  },

  async approveRetirementRequest(id: string, data?: Record<string, unknown>) {
    const response = await api.post(endpoints.retirement.approve.replace(':id', id), data)
    return response.data
  },

  async rejectRetirementRequest(id: string, reason?: string) {
    const response = await api.post(endpoints.retirement.reject.replace(':id', id), { reason })
    return response.data
  },

  async completeRetirementRequest(id: string, data: Record<string, unknown>) {
    const response = await api.post(endpoints.retirement.complete.replace(':id', id), data)
    return response.data
  },

  async verifyRetirementRequest(id: string) {
    const response = await api.post(endpoints.retirement.verify.replace(':id', id))
    return response.data
  },

  // Audits
  async getAuditRequests(params?: QueryParams) {
    const response = await api.get(endpoints.audits.requests, { params })
    return response.data
  },

  async getAuditStats() {
    const response = await api.get(endpoints.audits.stats)
    return response.data
  },

  async submitAuditRequest(data: AuditData) {
    const response = await api.post(endpoints.audits.submit, data)
    return response.data
  },

  async updateAuditRequest(id: string, data: Partial<AuditData>) {
    const response = await api.put(endpoints.audits.update.replace(':id', id), data)
    return response.data
  },

  async completeAuditRequest(id: string, data: Record<string, unknown>) {
    const response = await api.post(endpoints.audits.complete.replace(':id', id), data)
    return response.data
  },

  async submitAuditFindings(id: string, data: Record<string, unknown>) {
    const response = await api.post(endpoints.audits.findings.replace(':id', id), data)
    return response.data
  },

  // Certificates
  async getCertificateTemplates() {
    const response = await api.get(endpoints.certificates.templates)
    return response.data
  },

  async getCertificateStats() {
    const response = await api.get(endpoints.certificates.stats)
    return response.data
  },

  async generateCertificate(data: Record<string, unknown>) {
    const response = await api.post(endpoints.certificates.generate, data)
    return response.data
  },

  async downloadCertificate(id: string) {
    const response = await api.get(endpoints.certificates.download.replace(':id', id))
    return response.data
  },

  async verifyCertificate(id: string) {
    const response = await api.post(endpoints.certificates.verify.replace(':id', id))
    return response.data
  },

  // Blockchain
  async getBlockchainStatus() {
    const response = await api.get(endpoints.blockchain.status)
    return response.data
  },

  async testMint(data: Record<string, unknown>) {
    const response = await api.post(endpoints.blockchain.testMint, data)
    return response.data
  },

  async testBurn(data: Record<string, unknown>) {
    const response = await api.post(endpoints.blockchain.testBurn, data)
    return response.data
  },

  async getBlockchainBalance(address: string) {
    const response = await api.get(`${endpoints.blockchain.balance}?address=${address}`)
    return response.data
  },

  async getBlockchainTransactions(params?: QueryParams) {
    const response = await api.get(endpoints.blockchain.transactions, { params })
    return response.data
  },
}

export default api
