import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { apiService } from './api-service'

export interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  role: 'PROJECT_DEVELOPER' | 'COMPANY_BUYER' | 'AUDITOR' | 'PLATFORM_ADMIN' | 'REGISTRY_INTEGRATOR' | 'VERIFICATION_OFFICER' | 'BUYER'
  isEmailVerified?: boolean
  verificationStatus: string
  verificationLevel: string | number
  createdAt: string
  updatedAt: string
  walletAddress?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface AuthActions {
  login: (email: string, password: string) => Promise<void>
  register: (userData: RegisterData) => Promise<void>
  logout: () => void
  setUser: (user: User) => void
  setToken: (token: string) => void
  setLoading: (loading: boolean) => void
  refreshProfile: () => Promise<void>
}

export interface RegisterData {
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

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        // Only log in development mode
        if (process.env.NODE_ENV === 'development') {
          console.log('Auth Store: Login function called with:', { email })
        }
        
        set({ isLoading: true })
        try {
          if (process.env.NODE_ENV === 'development') {
            console.log('Auth Store: Attempting login with:', { email })
          }
          
          const response = await apiService.login(email, password)
          
          if (process.env.NODE_ENV === 'development') {
            console.log('Auth Store: Login response:', response)
          }
          
          if (response.success && response.data) {
            if (process.env.NODE_ENV === 'development') {
              console.log('Auth Store: Setting user data:', response.data.user)
            }
            
            set({
              user: response.data.user,
              token: response.data.accessToken,
              isAuthenticated: true,
              isLoading: false,
            })
            
            if (process.env.NODE_ENV === 'development') {
              console.log('Auth Store: Login successful, user set:', response.data.user)
            }
          } else {
            if (process.env.NODE_ENV === 'development') {
              console.log('Auth Store: Login failed - no success or data')
            }
            throw new Error(response.message || 'Login failed')
          }
        } catch (error) {
          // Only log detailed errors in development
          if (process.env.NODE_ENV === 'development') {
            console.error('Auth Store: Login error:', error)
          }
          set({ isLoading: false })
          
          // Re-throw with user-friendly message for 401 errors
          if (error && typeof error === 'object' && 'response' in error) {
            const axiosError = error as { response?: { status?: number } }
            if (axiosError.response?.status === 401) {
              throw new Error('Invalid email or password. Please try again.')
            }
          }
          
          throw error
        }
      },

      register: async (userData: RegisterData) => {
        // Only log in development mode
        if (process.env.NODE_ENV === 'development') {
          console.log('Auth Store: Register function called with:', userData)
        }
        
        set({ isLoading: true })
        try {
          if (process.env.NODE_ENV === 'development') {
            console.log('Auth Store: Attempting register with:', userData)
          }
          
          const response = await apiService.register(userData)
          
          if (process.env.NODE_ENV === 'development') {
            console.log('Auth Store: Register response:', response)
          }
          
          if (response.success && response.data) {
            if (process.env.NODE_ENV === 'development') {
              console.log('Auth Store: Setting user data:', response.data.user)
            }
            set({
              user: response.data.user,
              token: response.data.accessToken,
              isAuthenticated: true,
              isLoading: false,
            })
            console.log('Auth Store: Register successful, user set:', response.data.user)
          } else {
            console.log('Auth Store: Register failed - no success or data')
            throw new Error(response.message || 'Registration failed')
          }
        } catch (error) {
          console.error('Auth Store: Register error:', error)
          set({ isLoading: false })
          throw error
        }
      },

      logout: async () => {
        try {
          await apiService.logout()
        } catch (error) {
          console.error('Logout error:', error)
        } finally {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },

      refreshProfile: async () => {
        try {
          const response = await apiService.getProfile()
          if (response.success && response.data) {
            set({ user: response.data })
          }
        } catch (error) {
          console.error('Profile refresh error:', error)
        }
      },

      setUser: (user: User) => set({ user }),
      setToken: (token: string) => set({ token }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
