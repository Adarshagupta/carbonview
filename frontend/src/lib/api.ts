import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
  withCredentials: false, // Disable credentials to avoid CORS issues
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    console.log('Axios: Making request to:', config.url)
    console.log('Axios: Full URL:', (config.baseURL || '') + (config.url || ''))
    console.log('Axios: Method:', config.method?.toUpperCase())
    
    const token = localStorage.getItem('auth-storage')
    if (token) {
      try {
        const parsed = JSON.parse(token)
        if (parsed.state?.token) {
          config.headers.Authorization = `Bearer ${parsed.state.token}`
          if (process.env.NODE_ENV === 'development') {
            console.log('Axios: Added auth token to request')
          }
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Error parsing auth token:', error)
        }
      }
    }
    return config
  },
  (error) => {
    // Only log detailed errors in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Axios: Request interceptor error:', error)
    }
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('Axios: Response received:', response.status, response.config?.url)
    }
    return response
  },
  (error) => {
    // Only log detailed errors in development mode
    if (process.env.NODE_ENV === 'development') {
      console.error('Axios: Response error:', error.response?.status, error.config?.url)
      console.error('Axios: Error details:', error.response?.data || error.message)
    }
    
    // Handle 401 errors gracefully
    if (error.response?.status === 401) {
      // Don't redirect if we're on login/register pages (user is trying to authenticate)
      const currentPath = window.location.pathname
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        localStorage.removeItem('auth-storage')
        window.location.href = '/login'
      }
      // For login/register pages, just pass the error through to be handled by the component
    }

    // Handle "User not found" (stale/invalid token mapping to deleted user)
    if (error.response?.status === 404 && 
        error.response?.data?.message === 'User not found' &&
        error.config?.url?.includes('/users/profile')) {
      try {
        localStorage.removeItem('auth-storage')
        console.log('🔧 Detected invalid user token - cleared auth cache')
      } catch {}
      // Let the page re-render unauthenticated; no redirect
    }
    
    return Promise.reject(error)
  }
)

// API endpoints
export const endpoints = {
  // Auth
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
  },
  
  // Users
  users: {
    list: '/users',
    stats: '/users/stats',
    profile: '/users/profile',
  },
  
  // Registry
  registry: {
    projects: '/registry/projects',
    stats: '/registry/stats',
    submit: '/registry/submit',
  },
  
  // Marketplace
  marketplace: {
    listings: '/marketplace/listings',
    stats: '/marketplace/stats',
    create: '/marketplace/create',
  },
  
  // Verification
  verification: {
    requests: '/verification/requests',
    stats: '/verification/stats',
    submit: '/verification/submit',
  },
  
  // Tokenization
  tokenization: {
    requests: '/tokenization/requests',
    stats: '/tokenization/stats',
    submit: '/tokenization/submit',
  },
  
  // Emissions
  emissions: {
    records: '/emissions/records',
    stats: '/emissions/stats',
    submit: '/emissions/submit',
  },
  
  // Retirement
  retirement: {
    requests: '/retirement/requests',
    stats: '/retirement/stats',
    submit: '/retirement/submit',
  },
  
  // Audits
  audits: {
    requests: '/audits/requests',
    stats: '/audits/stats',
    submit: '/audits/submit',
  },
  
  // Certificates
  certificates: {
    templates: '/certificates/templates',
    stats: '/certificates/stats',
    generate: '/certificates/generate',
  },
  
  // Blockchain
  blockchain: {
    status: '/blockchain/status',
    testMint: '/blockchain/test-mint',
    testBurn: '/blockchain/test-burn',
  },
  
  // Health
  health: '/health',
}
