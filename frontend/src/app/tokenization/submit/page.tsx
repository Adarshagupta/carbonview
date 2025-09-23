'use client'

import { useState, useEffect } from 'react'
import { useAuthStore } from '@/lib/auth-store'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Coins, 
  ArrowLeft,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react'
import Link from 'next/link'
import { api, endpoints } from '@/lib/api'
import { useRouter } from 'next/navigation'

interface Project {
  id: string
  name: string
  description: string
  projectType: string
  methodology: string
  country: string
  status: string
  creditsIssued: number
  creditsAvailable: number
  pricePerCredit: number
}

interface TokenizationForm {
  registryProjectId: string
  quantityToTokenize: number
  registryCreditSerialNumbers: string[]
  recipientAddress: string
  metadata?: any
}

export default function SubmitTokenizationPage() {
  const { user, isAuthenticated } = useAuthStore()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [formData, setFormData] = useState<TokenizationForm>({
    registryProjectId: '',
    quantityToTokenize: 0,
    registryCreditSerialNumbers: [],
    recipientAddress: '',
    metadata: {}
  })
  const [serialNumbers, setSerialNumbers] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get(endpoints.registry.projects)
        const availableProjects = response.data.data?.projects?.filter(
          (project: Project) => project.status === 'APPROVED' && project.creditsAvailable > 0
        ) || []
        setProjects(availableProjects)
      } catch (error) {
        console.error('Error fetching projects:', error)
      }
    }

    if (isAuthenticated) {
      fetchProjects()
    }
  }, [isAuthenticated])

  const handleProjectSelect = (projectId: string) => {
    const project = projects.find(p => p.id === projectId)
    setSelectedProject(project || null)
    setFormData(prev => ({
      ...prev,
      registryProjectId: projectId,
      quantityToTokenize: 0
    }))
  }

  const handleSerialNumbersChange = (value: string) => {
    setSerialNumbers(value)
    const numbers = value.split('\n').filter(num => num.trim())
    setFormData(prev => ({
      ...prev,
      registryCreditSerialNumbers: numbers
    }))
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.registryProjectId) {
      newErrors.registryProjectId = 'Please select a project'
    }

    if (!formData.quantityToTokenize || formData.quantityToTokenize <= 0) {
      newErrors.quantityToTokenize = 'Please enter a valid quantity'
    }

    if (selectedProject && formData.quantityToTokenize > selectedProject.creditsAvailable) {
      newErrors.quantityToTokenize = 'Quantity exceeds available credits'
    }

    if (!formData.recipientAddress) {
      newErrors.recipientAddress = 'Please enter recipient address'
    } else if (!/^0x[a-fA-F0-9]{40}$/.test(formData.recipientAddress)) {
      newErrors.recipientAddress = 'Please enter a valid Ethereum address'
    }

    if (formData.registryCreditSerialNumbers.length === 0) {
      newErrors.serialNumbers = 'Please enter at least one serial number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const response = await api.post(endpoints.tokenization.submit, formData)
      
      if (response.data.success) {
        router.push('/tokenization?success=true')
      }
    } catch (error) {
      console.error('Error submitting tokenization request:', error)
      setErrors({ submit: 'Failed to submit tokenization request. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-8">Please log in to submit tokenization requests.</p>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (user?.role !== 'PROJECT_DEVELOPER') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">This page is only accessible to project developers.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Link href="/tokenization">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tokenization
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Tokenize Carbon Credits</h1>
          <p className="text-gray-600 mt-2">
            Convert your verified carbon credits into blockchain tokens
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Project Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Select Project
              </CardTitle>
              <CardDescription>
                Choose the project whose credits you want to tokenize
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="project">Project *</Label>
                  <Select onValueChange={handleProjectSelect} value={formData.registryProjectId}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select a project" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{project.name}</span>
                            <span className="text-sm text-gray-500">
                              {project.creditsAvailable.toLocaleString()} credits available
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.registryProjectId && (
                    <p className="text-red-500 text-sm mt-1">{errors.registryProjectId}</p>
                  )}
                </div>

                {selectedProject && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Project Details</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Type:</span>
                        <span className="ml-2 font-medium">{selectedProject.projectType}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Methodology:</span>
                        <span className="ml-2 font-medium">{selectedProject.methodology}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Country:</span>
                        <span className="ml-2 font-medium">{selectedProject.country}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Available Credits:</span>
                        <span className="ml-2 font-medium">{selectedProject.creditsAvailable.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tokenization Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Coins className="h-5 w-5 mr-2" />
                Tokenization Details
              </CardTitle>
              <CardDescription>
                Specify the quantity and details for tokenization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="quantity">Quantity to Tokenize *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={selectedProject?.creditsAvailable || undefined}
                  value={formData.quantityToTokenize}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    quantityToTokenize: parseInt(e.target.value) || 0
                  }))}
                  className="mt-1"
                  placeholder="Enter quantity"
                />
                {errors.quantityToTokenize && (
                  <p className="text-red-500 text-sm mt-1">{errors.quantityToTokenize}</p>
                )}
                {selectedProject && (
                  <p className="text-sm text-gray-500 mt-1">
                    Maximum: {selectedProject.creditsAvailable.toLocaleString()} credits
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="recipient">Recipient Wallet Address *</Label>
                <Input
                  id="recipient"
                  type="text"
                  value={formData.recipientAddress}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    recipientAddress: e.target.value
                  }))}
                  className="mt-1"
                  placeholder="0x742d35Cc6634C0532925a3b8D0c9C5e3b2f2b0f1"
                />
                {errors.recipientAddress && (
                  <p className="text-red-500 text-sm mt-1">{errors.recipientAddress}</p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Enter the Ethereum wallet address where tokens will be sent
                </p>
              </div>

              <div>
                <Label htmlFor="serialNumbers">Credit Serial Numbers *</Label>
                <Textarea
                  id="serialNumbers"
                  value={serialNumbers}
                  onChange={(e) => handleSerialNumbersChange(e.target.value)}
                  className="mt-1"
                  placeholder="VCS-001-2024-001&#10;VCS-001-2024-002&#10;VCS-001-2024-003"
                  rows={4}
                />
                {errors.serialNumbers && (
                  <p className="text-red-500 text-sm mt-1">{errors.serialNumbers}</p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Enter one serial number per line. These should match the credits you want to tokenize.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
              <CardDescription>
                Optional metadata for your tokenization request
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="metadata">Notes</Label>
                <Textarea
                  id="metadata"
                  value={formData.metadata?.notes || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, notes: e.target.value }
                  }))}
                  className="mt-1"
                  placeholder="Any additional notes or information..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <Link href="/tokenization">
              <Button variant="outline">Cancel</Button>
            </Link>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Coins className="h-4 w-4 mr-2" />
                  Submit Tokenization Request
                </>
              )}
            </Button>
          </div>

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-red-400" />
                <div className="ml-3">
                  <p className="text-sm text-red-800">{errors.submit}</p>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
