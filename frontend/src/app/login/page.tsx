'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/lib/auth-store'
import { apiService } from '@/lib/api-service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Leaf, Eye, EyeOff } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')
  const router = useRouter()
  const { login, isLoading } = useAuthStore()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  // Check backend connection on component mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/health')
        if (response.ok) {
          setConnectionStatus('connected')
        } else {
          setConnectionStatus('disconnected')
        }
      } catch (error) {
        console.error('Backend connection failed:', error)
        setConnectionStatus('disconnected')
      }
    }
    
    checkConnection()
  }, [])

  const onSubmit = async (data: LoginForm) => {
    setError('')
    
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('Login form submitted with data:', data)
    }
    
    try {
      if (process.env.NODE_ENV === 'development') {
        console.log('Calling login function...')
      }
      
      await login(data.email.trim().toLowerCase(), data.password)
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Login successful, redirecting...')
      }
      
      // Add a small delay to ensure state is updated
      setTimeout(() => {
        router.push('/')
      }, 100)
    } catch (err: unknown) {
      // Only log detailed errors in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Login error:', err)
      }
      
      // Extract user-friendly error message
      let errorMessage = 'Login failed. Please check your credentials.'
      
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { status?: number; data?: { message?: string } } }
        if (axiosError.response?.status === 401) {
          errorMessage = 'Invalid email or password. Please try again.'
        } else if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message
        }
      } else if (err instanceof Error) {
        if (err.message.includes('401') || err.message.includes('Unauthorized')) {
          errorMessage = 'Invalid email or password. Please try again.'
        }
      }
      
      setError(errorMessage)
    }
  }

  const testDirectAPI = async () => {
    console.log('Testing direct API call...')
    try {
      const response = await apiService.login('test@example.com', 'testpass')
      console.log('Direct API test successful:', response)
      setError('Direct API test successful! Check console.')
    } catch (error) {
      console.error('Direct API test failed:', error)
      setError('Direct API test failed! Check console.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="flex items-center justify-center space-x-2">
            <Leaf className="h-12 w-12 text-primary" />
            <span className="text-3xl font-bold text-foreground">CarbonCredits</span>
          </Link>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Or{' '}
            <Link href="/register" className="font-medium text-primary hover:text-primary/80">
              create a new account
            </Link>
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    {...register('password')}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password.message}</p>
                )}
              </div>

                     <Button type="submit" className="w-full" disabled={isLoading}>
                       {isLoading ? 'Signing in...' : 'Sign in'}
                     </Button>
                     
                     <Button 
                       type="button" 
                       variant="outline" 
                       className="w-full" 
                       onClick={testDirectAPI}
                     >
                       Test Direct API Call
                     </Button>
            </form>
          </CardContent>
        </Card>

        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' : 
              connectionStatus === 'disconnected' ? 'bg-red-500' : 
              'bg-yellow-500'
            }`}></div>
            <span className="text-xs text-gray-500">
              Backend: {connectionStatus === 'connected' ? 'Connected' : 
                       connectionStatus === 'disconnected' ? 'Disconnected' : 
                       'Checking...'}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Demo credentials: developer@example.com / SecurePass123!
          </p>
        </div>
      </div>
    </div>
  )
}
