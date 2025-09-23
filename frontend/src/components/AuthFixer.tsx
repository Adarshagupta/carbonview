'use client'

import { useState } from 'react'
import { AuthFix } from '@/utils/auth-fix'

export default function AuthFixer() {
  const [isFixing, setIsFixing] = useState(false)

  const handleQuickFix = async () => {
    setIsFixing(true)
    
    try {
      console.log('🔧 Starting authentication fix...')
      
      // Clear storage
      AuthFix.clearAuthStorage()
      
      // Show success message
      alert('Authentication cache cleared! You will be redirected to registration.')
      
      // Wait a moment then redirect
      setTimeout(() => {
        AuthFix.redirectToRegister()
      }, 1000)
      
    } catch (error) {
      console.error('Error during fix:', error)
      alert('Error occurred during fix. Please manually clear your browser cache.')
    } finally {
      setIsFixing(false)
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg max-w-sm">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Authentication Error
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>Your session is invalid. This usually happens when there&apos;s cached authentication data from development.</p>
            </div>
            <div className="mt-4">
              <button
                onClick={handleQuickFix}
                disabled={isFixing}
                className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isFixing ? 'Fixing...' : '🔧 Quick Fix'}
              </button>
            </div>
            <div className="mt-2 text-xs text-red-600">
              This will clear your session and redirect to registration.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
