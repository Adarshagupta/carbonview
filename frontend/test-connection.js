// Test script to verify backend connection
const testConnection = async () => {
  try {
    console.log('Testing backend connection...')
    
    // Test health endpoint
    const healthResponse = await fetch('http://localhost:3000/api/health')
    const healthData = await healthResponse.json()
    console.log('Health check:', healthData)
    
    // Test login endpoint
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'developer@example.com',
        password: 'SecurePass123!'
      })
    })
    
    const loginData = await loginResponse.json()
    console.log('Login test:', loginData)
    
  } catch (error) {
    console.error('Connection test failed:', error)
  }
}

// Run the test
testConnection()
