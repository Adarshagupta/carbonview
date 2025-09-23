'use client'

import { useState } from 'react'

interface VerificationOfficerProfileProps {
  profile: any
  isEditing: boolean
  onSave: (data: any) => void
}

export default function VerificationOfficerProfile({ profile, isEditing, onSave }: VerificationOfficerProfileProps) {
  const [verificationTasks, setVerificationTasks] = useState([
    {
      id: '1',
      type: 'USER_VERIFICATION',
      entityName: 'EcoTech Solutions Ltd.',
      entityType: 'PROJECT_DEVELOPER',
      status: 'UNDER_REVIEW',
      priority: 'HIGH',
      submissionDate: '2024-03-08',
      documentsCount: 5,
      verificationLevel: 'ENHANCED',
      estimatedCompletion: '2024-03-15',
    },
    {
      id: '2',
      type: 'DOCUMENT_VERIFICATION',
      entityName: 'GreenFuture Corp',
      entityType: 'COMPANY_BUYER',
      status: 'PENDING_DOCUMENTS',
      priority: 'MEDIUM',
      submissionDate: '2024-03-05',
      documentsCount: 3,
      verificationLevel: 'BASIC',
      estimatedCompletion: '2024-03-12',
    },
    {
      id: '3',
      type: 'COMPLIANCE_CHECK',
      entityName: 'Solar Innovations Inc.',
      entityType: 'PROJECT_DEVELOPER',
      status: 'APPROVED',
      priority: 'LOW',
      submissionDate: '2024-02-20',
      documentsCount: 7,
      verificationLevel: 'PREMIUM',
      estimatedCompletion: '2024-03-01',
    },
  ])

  const [recentDecisions, setRecentDecisions] = useState([
    {
      id: '1',
      entityName: 'Carbon Solutions Ltd.',
      decision: 'APPROVED',
      level: 'ENHANCED',
      date: '2024-03-01',
      notes: 'All documentation verified successfully.',
    },
    {
      id: '2',
      entityName: 'Green Energy Corp',
      decision: 'REJECTED',
      level: 'BASIC',
      date: '2024-02-28',
      notes: 'Incomplete business license documentation.',
    },
    {
      id: '3',
      entityName: 'Eco Developers Inc.',
      decision: 'APPROVED',
      level: 'PREMIUM',
      date: '2024-02-25',
      notes: 'Excellent documentation and compliance record.',
    },
  ])

  const pendingTasks = verificationTasks.filter(t => t.status === 'UNDER_REVIEW' || t.status === 'PENDING_DOCUMENTS').length
  const completedToday = recentDecisions.filter(d => new Date(d.date).toDateString() === new Date().toDateString()).length
  const approvalRate = (recentDecisions.filter(d => d.decision === 'APPROVED').length / recentDecisions.length * 100).toFixed(1)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'UNDER_REVIEW': return 'bg-blue-100 text-blue-800'
      case 'PENDING_DOCUMENTS': return 'bg-yellow-100 text-yellow-800'
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'bg-red-100 text-red-800'
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800'
      case 'LOW': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Verification Officer Statistics */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">{pendingTasks}</div>
            <div className="text-sm text-gray-600">Pending Tasks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{completedToday}</div>
            <div className="text-sm text-gray-600">Completed Today</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{approvalRate}%</div>
            <div className="text-sm text-gray-600">Approval Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{recentDecisions.length}</div>
            <div className="text-sm text-gray-600">Recent Reviews</div>
          </div>
        </div>
      </div>

      {/* Authority Information */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Authority</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Authorization Level</label>
            <select
              value={profile?.authorizationLevel || 'BASIC'}
              disabled={!isEditing}
              onChange={(e) => onSave({ authorizationLevel: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="BASIC">Basic Verification</option>
              <option value="ENHANCED">Enhanced Verification</option>
              <option value="PREMIUM">Premium Verification</option>
              <option value="ALL">All Levels</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jurisdiction</label>
            <input
              type="text"
              value={profile?.jurisdiction || 'Global'}
              disabled={!isEditing}
              onChange={(e) => onSave({ jurisdiction: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="e.g., United States, European Union, Global"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Verification Specialties</label>
            <textarea
              value={profile?.verificationSpecialties?.join(', ') || ''}
              disabled={!isEditing}
              onChange={(e) => onSave({ verificationSpecialties: e.target.value.split(', ').filter(s => s.trim()) })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Enter specialties separated by commas (e.g., Corporate Verification, Document Authentication, Compliance Review)"
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <a
            href="/verification/pending"
            className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            Review Pending
          </a>
          <a
            href="/verification/documents"
            className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
          >
            Document Review
          </a>
          <a
            href="/verification/reports"
            className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm font-medium"
          >
            Generate Reports
          </a>
          <a
            href="/verification/statistics"
            className="flex items-center justify-center px-4 py-3 bg-orange-600 text-white rounded-md hover:bg-orange-700 text-sm font-medium"
          >
            View Statistics
          </a>
        </div>
      </div>

      {/* Pending Verification Tasks */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Pending Verification Tasks</h3>
          <a
            href="/verification"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
          >
            View All Tasks
          </a>
        </div>
        
        <div className="space-y-4">
          {verificationTasks.filter(t => t.status !== 'APPROVED' && t.status !== 'REJECTED').map((task) => (
            <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{task.entityName}</h4>
                  <p className="text-sm text-gray-600">{task.entityType.replace('_', ' ')}</p>
                  <p className="text-xs text-gray-500 mt-1">{task.type.replace('_', ' ')}</p>
                </div>
                <div className="flex space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Verification Level</div>
                  <div className="font-medium">{task.verificationLevel}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Submission Date</div>
                  <div className="font-medium">{new Date(task.submissionDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Documents</div>
                  <div className="font-medium">{task.documentsCount} files</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Est. Completion</div>
                  <div className="font-medium">{new Date(task.estimatedCompletion).toLocaleDateString()}</div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <a
                  href={`/verification/tasks/${task.id}`}
                  className="px-3 py-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                >
                  Review Application
                </a>
                <a
                  href={`/verification/tasks/${task.id}/documents`}
                  className="px-3 py-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Documents
                </a>
                {task.status === 'UNDER_REVIEW' && (
                  <a
                    href={`/verification/tasks/${task.id}/decide`}
                    className="px-3 py-1 text-green-600 hover:text-green-800 text-sm font-medium"
                  >
                    Make Decision
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Verification Decisions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Verification Decisions</h3>
        <div className="space-y-4">
          {recentDecisions.map((decision) => (
            <div key={decision.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{decision.entityName}</h4>
                  <p className="text-sm text-gray-600">Verification Level: {decision.level}</p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDecisionColor(decision.decision)}`}>
                    {decision.decision}
                  </span>
                  <div className="text-sm text-gray-600 mt-2">
                    {new Date(decision.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="p-3 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-600">Decision Notes:</div>
                <div className="text-sm text-gray-900">{decision.notes}</div>
              </div>
              
              <div className="mt-4 flex space-x-3">
                <a
                  href={`/verification/decisions/${decision.id}/certificate`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Certificate
                </a>
                <a
                  href={`/verification/decisions/${decision.id}/details`}
                  className="text-green-600 hover:text-green-800 text-sm font-medium"
                >
                  View Details
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Verification Guidelines</h3>
        <div className="space-y-3 text-sm text-blue-800">
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <strong>Basic Verification:</strong> Verify identity documents and basic business registration
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <strong>Enhanced Verification:</strong> Additional financial documentation and compliance checks
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <div>
              <strong>Premium Verification:</strong> Comprehensive due diligence including site visits and third-party validation
            </div>
          </div>
          <div className="flex items-start space-x-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <div>
              All decisions must be made within the specified timeframe and include detailed justification
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
