'use client'

import { useState } from 'react'

interface AuditorProfileProps {
  profile: any
  isEditing: boolean
  onSave: (data: any) => void
}

export default function AuditorProfile({ profile, isEditing, onSave }: AuditorProfileProps) {
  const [auditAssignments, setAuditAssignments] = useState([
    {
      id: '1',
      type: 'PROJECT_VERIFICATION',
      projectName: 'Mangrove Restoration Project',
      company: 'EcoRestore Ltd.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      assignedDate: '2024-03-05',
      dueDate: '2024-03-20',
      progress: 65,
      estimatedHours: 40,
      completedHours: 26,
    },
    {
      id: '2',
      type: 'RETIREMENT_AUDIT',
      projectName: 'Corporate Carbon Credits Retirement',
      company: 'GreenTech Corp',
      status: 'PENDING_REVIEW',
      priority: 'MEDIUM',
      assignedDate: '2024-02-28',
      dueDate: '2024-03-15',
      progress: 90,
      estimatedHours: 20,
      completedHours: 18,
    },
    {
      id: '3',
      type: 'EMISSIONS_VERIFICATION',
      projectName: 'Solar Farm Emissions Report',
      company: 'Solar Solutions Inc.',
      status: 'COMPLETED',
      priority: 'LOW',
      assignedDate: '2024-02-01',
      dueDate: '2024-02-25',
      progress: 100,
      estimatedHours: 30,
      completedHours: 32,
    },
  ])

  const [certifications, setCertifications] = useState([
    {
      id: '1',
      name: 'Verified Carbon Standard (VCS) Lead Auditor',
      issuer: 'Verra',
      issueDate: '2023-01-15',
      expiryDate: '2026-01-15',
      status: 'ACTIVE',
      credentialId: 'VCS-LA-2023-001',
    },
    {
      id: '2',
      name: 'Gold Standard Validator',
      issuer: 'Gold Standard',
      issueDate: '2022-06-20',
      expiryDate: '2025-06-20',
      status: 'ACTIVE',
      credentialId: 'GS-VAL-2022-157',
    },
    {
      id: '3',
      name: 'ISO 14064 Lead Verifier',
      issuer: 'International Organization for Standardization',
      issueDate: '2021-11-10',
      expiryDate: '2024-11-10',
      status: 'EXPIRING_SOON',
      credentialId: 'ISO-14064-LV-2021-089',
    },
  ])

  const activeAudits = auditAssignments.filter(a => a.status === 'IN_PROGRESS' || a.status === 'PENDING_REVIEW').length
  const completedAudits = auditAssignments.filter(a => a.status === 'COMPLETED').length
  const totalHoursWorked = auditAssignments.reduce((sum, a) => sum + a.completedHours, 0)
  const activeCertifications = certifications.filter(c => c.status === 'ACTIVE').length

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800'
      case 'PENDING_REVIEW': return 'bg-yellow-100 text-yellow-800'
      case 'COMPLETED': return 'bg-green-100 text-green-800'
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

  return (
    <div className="space-y-6">
      {/* Auditor Statistics */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Auditor Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{activeAudits}</div>
            <div className="text-sm text-gray-600">Active Audits</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{completedAudits}</div>
            <div className="text-sm text-gray-600">Completed Audits</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{totalHoursWorked}</div>
            <div className="text-sm text-gray-600">Hours Worked</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{activeCertifications}</div>
            <div className="text-sm text-gray-600">Active Certifications</div>
          </div>
        </div>
      </div>

      {/* Professional Information */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Specializations</label>
            <textarea
              value={profile?.specializations?.join(', ') || ''}
              disabled={!isEditing}
              onChange={(e) => onSave({ specializations: e.target.value.split(', ').filter(s => s.trim()) })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Enter specializations separated by commas (e.g., Forest Carbon, Renewable Energy, Industrial Emissions)"
            />
          </div>
        </div>
      </div>

      {/* Current Audit Assignments */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Current Audit Assignments</h3>
          <a
            href="/audits"
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm font-medium"
          >
            View All Audits
          </a>
        </div>
        
        <div className="space-y-4">
          {auditAssignments.filter(a => a.status !== 'COMPLETED').map((audit) => (
            <div key={audit.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{audit.projectName}</h4>
                  <p className="text-sm text-gray-600">{audit.company}</p>
                  <p className="text-xs text-gray-500 mt-1">{audit.type.replace('_', ' ')}</p>
                </div>
                <div className="flex space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(audit.priority)}`}>
                    {audit.priority}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(audit.status)}`}>
                    {audit.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Progress</span>
                  <span>{audit.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full" 
                    style={{ width: `${audit.progress}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Assigned Date</div>
                  <div className="font-medium">{new Date(audit.assignedDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Due Date</div>
                  <div className="font-medium">{new Date(audit.dueDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Hours: {audit.completedHours}/{audit.estimatedHours}</div>
                  <div className="font-medium">
                    {Math.round((audit.completedHours / audit.estimatedHours) * 100)}% Complete
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <a
                  href={`/audits/${audit.id}`}
                  className="px-3 py-1 text-purple-600 hover:text-purple-800 text-sm font-medium"
                >
                  Continue Audit
                </a>
                {audit.status === 'PENDING_REVIEW' && (
                  <a
                    href={`/audits/${audit.id}/submit`}
                    className="px-3 py-1 text-green-600 hover:text-green-800 text-sm font-medium"
                  >
                    Submit Findings
                  </a>
                )}
                <a
                  href={`/audits/${audit.id}/documents`}
                  className="px-3 py-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Documents
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Certifications & Credentials */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Certifications & Credentials</h3>
        <div className="space-y-4">
          {certifications.map((cert) => (
            <div key={cert.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{cert.name}</h4>
                  <p className="text-sm text-gray-600">{cert.issuer}</p>
                  <p className="text-xs text-gray-500 mt-1">ID: {cert.credentialId}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  cert.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                  cert.status === 'EXPIRING_SOON' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {cert.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Issue Date</div>
                  <div className="font-medium">{new Date(cert.issueDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Expiry Date</div>
                  <div className="font-medium">{new Date(cert.expiryDate).toLocaleDateString()}</div>
                </div>
              </div>
              
              {cert.status === 'EXPIRING_SOON' && (
                <div className="mt-4 p-3 bg-yellow-50 rounded-md">
                  <div className="text-sm text-yellow-800">
                    ⚠️ This certification expires soon. Consider renewing to maintain your audit eligibility.
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Audit History */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Completed Audits</h3>
        <div className="space-y-4">
          {auditAssignments.filter(a => a.status === 'COMPLETED').map((audit) => (
            <div key={audit.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{audit.projectName}</h4>
                  <p className="text-sm text-gray-600">{audit.company}</p>
                  <p className="text-xs text-gray-500 mt-1">{audit.type.replace('_', ' ')}</p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    COMPLETED
                  </span>
                  <div className="text-sm text-gray-600 mt-2">
                    {audit.completedHours} hours
                  </div>
                </div>
              </div>
              
              <div className="mt-4 flex space-x-3">
                <a
                  href={`/audits/${audit.id}/report`}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Report
                </a>
                <a
                  href={`/audits/${audit.id}/certificate`}
                  className="text-green-600 hover:text-green-800 text-sm font-medium"
                >
                  Download Certificate
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
