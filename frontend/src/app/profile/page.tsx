'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { api } from '@/lib/api'
import ProjectDeveloperProfile from '@/components/profile/ProjectDeveloperProfile'
import CompanyBuyerProfile from '@/components/profile/CompanyBuyerProfile'
import AuditorProfile from '@/components/profile/AuditorProfile'
import VerificationOfficerProfile from '@/components/profile/VerificationOfficerProfile'
import { AuthFix } from '@/utils/auth-fix'

interface UserProfile {
  id: string
  email: string
  role: string
  walletAddress?: string
  verificationStatus: string
  verificationLevel: string
  isActive: boolean
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
  // Extended profile fields
  companyName?: string
  contactPerson?: string
  phoneNumber?: string
  address?: string
  country?: string
  website?: string
  description?: string
  // Role-specific fields
  certifications?: string[]
  specializations?: string[]
  auditExperience?: number
  projectsCompleted?: number
  creditsRetired?: number
  // Verification documents
  identityDocument?: string
  businessLicense?: string
  taxCertificate?: string
  bankStatement?: string
}

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuthStore()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const [hasAuthError, setHasAuthError] = useState(false)

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchProfile()
    }
  }, [isAuthenticated, user])

  const fetchProfile = async () => {
    try {
      setIsLoading(true)
      const response = await api.get('/users/profile')
      setProfile(response.data.data)
    } catch (error) {
      console.error('Error fetching profile:', error)
      
      // Check if this is a "User not found" error (invalid token)
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { status?: number, data?: { message?: string } } }
        if (axiosError.response?.status === 404 && 
            axiosError.response?.data?.message === 'User not found') {
          
          console.log('🔧 Detected invalid authentication token.')
          setHasAuthError(true)
          return
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleSave = async (updatedProfile: Partial<UserProfile>) => {
    try {
      setIsSaving(true)
      const response = await api.put('/users/profile', updatedProfile)
      setProfile(response.data.data)
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const getRoleDisplayName = (role: string) => {
    const roleNames: Record<string, string> = {
      PROJECT_DEVELOPER: 'Project Developer',
      COMPANY_BUYER: 'Company Buyer',
      AUDITOR: 'Auditor',
      PLATFORM_ADMIN: 'Platform Administrator',
      VERIFICATION_OFFICER: 'Verification Officer',
    }
    return roleNames[role] || role
  }

  const getVerificationStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      VERIFIED: 'text-green-600 bg-green-100',
      PENDING: 'text-yellow-600 bg-yellow-100',
      UNVERIFIED: 'text-gray-600 bg-gray-100',
      REJECTED: 'text-red-600 bg-red-100',
      SUSPENDED: 'text-red-600 bg-red-100',
    }
    return colors[status] || 'text-gray-600 bg-gray-100'
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please log in to view your profile</h1>
          <a href="/login" className="text-blue-600 hover:text-blue-800">Go to Login</a>
        </div>
      </div>
    )
  }

  if (hasAuthError) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white shadow rounded-lg p-8 text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-2">Session Invalid</h1>
            <p className="text-gray-600 mb-6">
              Your authentication session is invalid. This usually happens when there&apos;s cached data from development.
            </p>
            
            <div className="space-y-4">
              <button
                onClick={() => {
                  AuthFix.clearAuthStorage()
                  alert('Cache cleared! Redirecting to registration...')
                  setTimeout(() => AuthFix.redirectToRegister(), 1000)
                }}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-medium"
              >
                🔧 Fix Authentication (Recommended)
              </button>
              
              <div className="text-sm text-gray-500">
                This will clear your session and redirect you to create a new account
              </div>
              
              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 mb-3">Or try these alternatives:</p>
                <div className="space-y-2">
                  <a
                    href="/register"
                    className="block w-full bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700"
                  >
                    Register New Account
                  </a>
                  <button
                    onClick={() => {
                      localStorage.clear()
                      sessionStorage.clear()
                      window.location.href = '/login'
                    }}
                    className="block w-full bg-gray-600 text-white px-4 py-2 rounded text-sm hover:bg-gray-700"
                  >
                    Clear All Data & Login
                  </button>
                </div>
              </div>
            </div>
            
            <div className="mt-6 text-xs text-gray-500">
              Need help? Check browser console for more details.
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-6 py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="h-20 w-20 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {profile?.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    {profile?.companyName || profile?.email}
                  </h1>
                  <p className="text-lg text-gray-600">
                    {getRoleDisplayName(profile?.role || '')}
                  </p>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getVerificationStatusColor(profile?.verificationStatus || '')}`}>
                      {profile?.verificationStatus}
                    </span>
                    <span className="text-sm text-gray-500">
                      Level: {profile?.verificationLevel}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
                {isEditing && (
                  <button
                    onClick={() => handleSave(profile || {})}
                    disabled={isSaving}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Overview' },
                { id: 'company', name: 'Company Details' },
                { id: 'verification', name: 'Verification' },
                { id: 'documents', name: 'Documents' },
                ...(profile?.role === 'PROJECT_DEVELOPER' ? [{ id: 'role-specific', name: 'Projects' }] : []),
                ...(profile?.role === 'AUDITOR' ? [{ id: 'role-specific', name: 'Audits' }] : []),
                ...(profile?.role === 'COMPANY_BUYER' ? [{ id: 'role-specific', name: 'Purchases' }] : []),
                ...(profile?.role === 'VERIFICATION_OFFICER' ? [{ id: 'role-specific', name: 'Verification Tasks' }] : []),
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white shadow rounded-lg">
          {activeTab === 'overview' && (
            <OverviewTab profile={profile} isEditing={isEditing} onSave={handleSave} />
          )}
          {activeTab === 'company' && (
            <CompanyTab profile={profile} isEditing={isEditing} onSave={handleSave} />
          )}
          {activeTab === 'verification' && (
            <VerificationTab profile={profile} isEditing={isEditing} onSave={handleSave} />
          )}
          {activeTab === 'documents' && (
            <DocumentsTab profile={profile} isEditing={isEditing} onSave={handleSave} />
          )}
          {activeTab === 'role-specific' && profile?.role === 'PROJECT_DEVELOPER' && (
            <ProjectDeveloperProfile profile={profile} isEditing={isEditing} onSave={(data: unknown) => handleSave(data as Partial<UserProfile>)} />
          )}
          {activeTab === 'role-specific' && profile?.role === 'AUDITOR' && (
            <AuditorProfile profile={profile} isEditing={isEditing} onSave={(data: unknown) => handleSave(data as Partial<UserProfile>)} />
          )}
          {activeTab === 'role-specific' && profile?.role === 'COMPANY_BUYER' && (
            <CompanyBuyerProfile profile={profile} isEditing={isEditing} onSave={(data: unknown) => handleSave(data as Partial<UserProfile>)} />
          )}
          {activeTab === 'role-specific' && profile?.role === 'VERIFICATION_OFFICER' && (
            <VerificationOfficerProfile profile={profile} isEditing={isEditing} onSave={(data: unknown) => handleSave(data as Partial<UserProfile>)} />
          )}
        </div>
      </div>
    </div>
  )
}

// Overview Tab Component
function OverviewTab({ profile, isEditing, onSave }: { profile: UserProfile | null, isEditing: boolean, onSave: (data: Partial<UserProfile>) => void }) {
  return (
    <div className="px-6 py-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Account Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
          <input
            type="email"
            value={profile?.email || ''}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Wallet Address</label>
          <input
            type="text"
            value={profile?.walletAddress || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ walletAddress: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Account Status</label>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            profile?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {profile?.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Member Since</label>
          <p className="text-gray-900">{new Date(profile?.createdAt || '').toLocaleDateString()}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Last Login</label>
          <p className="text-gray-900">
            {profile?.lastLoginAt ? new Date(profile.lastLoginAt).toLocaleDateString() : 'Never'}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">User Role</label>
          <p className="text-gray-900">{profile?.role}</p>
        </div>
      </div>
    </div>
  )
}

// Company Tab Component
function CompanyTab({ profile, isEditing, onSave }: { profile: UserProfile | null, isEditing: boolean, onSave: (data: Partial<UserProfile>) => void }) {
  return (
    <div className="px-6 py-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Company Information</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
          <input
            type="text"
            value={profile?.companyName || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ companyName: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person</label>
          <input
            type="text"
            value={profile?.contactPerson || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ contactPerson: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
          <input
            type="tel"
            value={profile?.phoneNumber || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ phoneNumber: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
          <textarea
            value={profile?.address || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ address: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
          <input
            type="text"
            value={profile?.country || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ country: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
          <input
            type="url"
            value={profile?.website || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ website: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
          <textarea
            value={profile?.description || ''}
            disabled={!isEditing}
            onChange={(e) => onSave({ description: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
      </div>
    </div>
  )
}

// Verification Tab Component
function VerificationTab({ profile, isEditing, onSave }: { profile: UserProfile | null, isEditing: boolean, onSave: (data: Partial<UserProfile>) => void }) {
  return (
    <div className="px-6 py-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Verification Status</h2>
      <div className="space-y-6">
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Current Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Verification Status</label>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                profile?.verificationStatus === 'VERIFIED' ? 'bg-green-100 text-green-800' :
                profile?.verificationStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {profile?.verificationStatus}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Verification Level</label>
              <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {profile?.verificationLevel}
              </span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Account Status</label>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                profile?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {profile?.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {profile?.role === 'AUDITOR' && (
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Auditor Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience</label>
                <input
                  type="number"
                  value={profile?.auditExperience || 0}
                  disabled={!isEditing}
                  onChange={(e) => onSave({ auditExperience: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Projects Completed</label>
                <input
                  type="number"
                  value={profile?.projectsCompleted || 0}
                  disabled={!isEditing}
                  onChange={(e) => onSave({ projectsCompleted: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>
        )}

        {profile?.role === 'COMPANY_BUYER' && (
          <div className="bg-green-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Purchase History</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Credits Retired</label>
                <input
                  type="number"
                  value={profile?.creditsRetired || 0}
                  disabled={!isEditing}
                  onChange={(e) => onSave({ creditsRetired: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Documents Tab Component
function DocumentsTab({ profile, isEditing }: { profile: UserProfile | null, isEditing: boolean, onSave: (data: Partial<UserProfile>) => void }) {
  return (
    <div className="px-6 py-8">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Document Management</h2>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Identity Document</label>
            <div className="flex items-center space-x-3">
              <input
                type="file"
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {profile?.identityDocument && (
                <a href={profile.identityDocument} target="_blank" className="text-blue-600 hover:text-blue-800">
                  View
                </a>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Business License</label>
            <div className="flex items-center space-x-3">
              <input
                type="file"
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {profile?.businessLicense && (
                <a href={profile.businessLicense} target="_blank" className="text-blue-600 hover:text-blue-800">
                  View
                </a>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tax Certificate</label>
            <div className="flex items-center space-x-3">
              <input
                type="file"
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {profile?.taxCertificate && (
                <a href={profile.taxCertificate} target="_blank" className="text-blue-600 hover:text-blue-800">
                  View
                </a>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bank Statement</label>
            <div className="flex items-center space-x-3">
              <input
                type="file"
                disabled={!isEditing}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              {profile?.bankStatement && (
                <a href={profile.bankStatement} target="_blank" className="text-blue-600 hover:text-blue-800">
                  View
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
