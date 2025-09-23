'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { apiService } from '@/lib/api-service'

export default function DebugPage() {
  const [results, setResults] = useState<string[]>([])

  const addResult = (message: string) => {
    setResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  const testAPI = async () => {
    setResults([])
    
    try {
      addResult('Testing health endpoint...')
      const health = await apiService.getHealth()
      addResult(`Health: ${JSON.stringify(health)}`)
      
      addResult('Testing login endpoint...')
      const login = await apiService.login('test@example.com', 'testpass')
      addResult(`Login: ${JSON.stringify(login)}`)
      
    } catch (error: any) {
      addResult(`Error: ${error.message}`)
      if (error.response) {
        addResult(`Status: ${error.response.status}`)
        addResult(`Data: ${JSON.stringify(error.response.data)}`)
      }
    }
  }

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>API Debug Test</CardTitle>
          <CardDescription>Test API connections</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={testAPI}>Test API</Button>
          
          {results.length > 0 && (
            <div className="bg-gray-100 p-4 rounded-md">
              <h3 className="font-semibold mb-2">Results:</h3>
              {results.map((result, index) => (
                <div key={index} className="text-sm font-mono mb-1">
                  {result}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}



