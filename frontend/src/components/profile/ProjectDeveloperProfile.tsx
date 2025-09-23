'use client'

import { useState } from 'react'

interface ProjectDeveloperProfileProps {
  profile: any
  isEditing: boolean
  onSave: (data: any) => void
}

export default function ProjectDeveloperProfile({ profile, isEditing, onSave }: ProjectDeveloperProfileProps) {
  const [projects, setProjects] = useState([
    {
      id: '1',
      name: 'Solar Farm Project Alpha',
      type: 'SOLAR',
      status: 'ACTIVE',
      creditsGenerated: 5000,
      creditsSold: 3200,
      creditsRemaining: 1800,
      registrationDate: '2024-01-15',
      location: 'California, USA',
    },
    {
      id: '2',
      name: 'Wind Energy Initiative',
      type: 'WIND',
      status: 'PENDING_VERIFICATION',
      creditsGenerated: 0,
      creditsSold: 0,
      creditsRemaining: 0,
      registrationDate: '2024-02-20',
      location: 'Texas, USA',
    },
  ])

  return (
    <div className="space-y-6">
      {/* Project Statistics */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{projects.length}</div>
            <div className="text-sm text-gray-600">Total Projects</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {projects.reduce((sum, p) => sum + p.creditsGenerated, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Credits Generated</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {projects.reduce((sum, p) => sum + p.creditsSold, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Credits Sold</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {projects.reduce((sum, p) => sum + p.creditsRemaining, 0).toLocaleString()}
            </div>
            <div className="text-sm text-gray-600">Credits Available</div>
          </div>
        </div>
      </div>

      {/* Project Management */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">My Projects</h3>
          <a
            href="/registry"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            Submit New Project
          </a>
        </div>
        
        <div className="space-y-4">
          {projects.map((project) => (
            <div key={project.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{project.name}</h4>
                  <p className="text-sm text-gray-600">{project.location}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  project.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                  project.status === 'PENDING_VERIFICATION' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <div className="text-sm text-gray-600">Project Type</div>
                  <div className="font-medium">{project.type}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Registration Date</div>
                  <div className="font-medium">{new Date(project.registrationDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Credits Generated</div>
                  <div className="font-medium">{project.creditsGenerated.toLocaleString()}</div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <a
                  href={`/registry/projects/${project.id}`}
                  className="px-3 py-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Details
                </a>
                {project.status === 'ACTIVE' && (
                  <a
                    href={`/tokenization?projectId=${project.id}`}
                    className="px-3 py-1 text-green-600 hover:text-green-800 text-sm font-medium"
                  >
                    Request Tokenization
                  </a>
                )}
                <a
                  href={`/marketplace?projectId=${project.id}`}
                  className="px-3 py-1 text-purple-600 hover:text-purple-800 text-sm font-medium"
                >
                  List Credits
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tokenization Requests */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Tokenization Requests</h3>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No pending tokenization requests</p>
            <a
              href="/tokenization"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
            >
              Create Tokenization Request
            </a>
          </div>
        </div>
      </div>

      {/* Marketplace Listings */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Marketplace Listings</h3>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No active marketplace listings</p>
            <a
              href="/marketplace/create"
              className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm font-medium"
            >
              Create New Listing
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
