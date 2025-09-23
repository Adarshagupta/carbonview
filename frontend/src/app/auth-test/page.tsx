'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { apiService } from '@/lib/api-service'

export default function AuthTestPage() {
  const [testResults, setTestResults] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const testBackendConnection = async () => {
    setIsLoading(true)
    setTestResults([])
    
    try {
      addResult('Testing backend health endpoint...')
      const healthResponse = await apiService.getHealth()
      addResult(`Health check successful: ${JSON.stringify(healthResponse)}`)
      
      addResult('Testing login endpoint...')
      const loginResponse = await apiService.login('test@example.com', 'testpassword')
      addResult(`Login test successful: ${JSON.stringify(loginResponse)}`)
      
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
      addResult(`Error: ${errorMessage}`)
      if (error && typeof error === 'object' && 'response' in error) {
        const responseError = error as { response: { status: number; data: unknown } }
        addResult(`Response status: ${responseError.response.status}`)
        addResult(`Response data: ${JSON.stringify(responseError.response.data)}`)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Authentication Debug Test</CardTitle>
          <CardDescription>
            Test backend connection and authentication endpoints
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={testBackendConnection} 
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? 'Testing...' : 'Test Backend Connection'}
          </Button>
          
          {testResults.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Test Results:</h3>
              <div className="bg-gray-100 p-4 rounded-md max-h-96 overflow-y-auto">
                {testResults.map((result, index) => (
                  <div key={index} className="text-sm font-mono">
                    {result}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}



