'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Factory, 
  Upload, 
  FileText, 
  ArrowLeft,
  Save,
  X
} from 'lucide-react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { apiService } from '@/lib/api-service'

const emissionSchema = z.object({
  projectId: z.string().min(1, 'Project ID is required'),
  methodology: z.string().min(1, 'Methodology is required'),
  country: z.string().min(1, 'Country is required'),
  region: z.string().min(1, 'Region is required'),
  emissionType: z.enum(['CO2', 'CH4', 'N2O', 'OTHER']),
  amount: z.number().min(0, 'Amount must be positive'),
  unit: z.string().min(1, 'Unit is required'),
  measurementPeriodStart: z.string().min(1, 'Start date is required'),
  measurementPeriodEnd: z.string().min(1, 'End date is required'),
  description: z.string().optional(),
})

type EmissionForm = z.infer<typeof emissionSchema>

interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
}

export default function EmissionsSubmitPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<EmissionForm>({
    resolver: zodResolver(emissionSchema),
  })

  const emissionType = watch('emissionType')

  const onSubmit = async (data: EmissionForm) => {
    setIsSubmitting(true)
    
    try {
      // Transform form data to match backend API
      const reportData = {
        reportingPeriodStart: data.measurementPeriodStart,
        reportingPeriodEnd: data.measurementPeriodEnd,
        scope1Emissions: emissionType === 'CO2' ? data.amount : 0,
        scope2Emissions: 0,
        scope3Emissions: 0,
        totalEmissions: data.amount,
        calculationMethodology: data.methodology,
        activityData: [{
          activityType: 'ELECTRICITY_CONSUMPTION',
          scope: 'SCOPE_2',
          quantity: data.amount,
          unit: data.unit,
          emissionFactor: 0.4,
          emissionFactorUnit: 'kg CO2e/kWh',
          calculatedEmissions: data.amount,
          notes: data.description || ''
        }],
        supportingDocuments: uploadedFiles.map(file => file.name)
      }

      console.log('Submitting emissions report:', reportData)
      
      // Call real backend API
      const response = await apiService.submitEmissionsReport(reportData)
      console.log('Emissions report submitted successfully:', response)
      
      // Redirect to emissions page
      router.push('/emissions')
    } catch (error) {
      console.error('Error submitting emissions report:', error)
      alert('Failed to submit emissions report. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newFiles: UploadedFile[] = Array.from(files).map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
      }))
      setUploadedFiles(prev => [...prev, ...newFiles])
    }
  }

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId))
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center space-x-4 mb-8">
        <Link href="/emissions">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Emissions
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Submit Emission Record</h1>
          <p className="text-muted-foreground mt-2">
            Record carbon emissions for a project
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Project Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Factory className="h-5 w-5" />
                <span>Project Information</span>
              </CardTitle>
              <CardDescription>
                Basic information about the project
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="projectId">Project ID *</Label>
                <Input
                  id="projectId"
                  placeholder="e.g., PROJ-2024-001"
                  {...register('projectId')}
                />
                {errors.projectId && (
                  <p className="text-sm text-destructive">{errors.projectId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="methodology">Methodology *</Label>
                <select 
                  onChange={(e) => setValue('methodology', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select methodology</option>
                  <option value="ACM0001">ACM0001 - Grid Connected Renewable Electricity</option>
                  <option value="ACM0002">ACM0002 - Grid Connected Solar Power</option>
                  <option value="ACM0006">ACM0006 - Biomass Power Generation</option>
                  <option value="AR-AM0001">AR-AM0001 - Afforestation and Reforestation</option>
                  <option value="AR-AM0002">AR-AM0002 - Forest Management</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.methodology && (
                  <p className="text-sm text-destructive">{errors.methodology.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    placeholder="e.g., India"
                    {...register('country')}
                  />
                  {errors.country && (
                    <p className="text-sm text-destructive">{errors.country.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="region">Region *</Label>
                  <Input
                    id="region"
                    placeholder="e.g., Rajasthan"
                    {...register('region')}
                  />
                  {errors.region && (
                    <p className="text-sm text-destructive">{errors.region.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emission Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Factory className="h-5 w-5" />
                <span>Emission Details</span>
              </CardTitle>
              <CardDescription>
                Specific emission measurements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="emissionType">Emission Type *</Label>
                <select 
                  onChange={(e) => setValue('emissionType', e.target.value as 'CO2' | 'CH4' | 'N2O' | 'OTHER')}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select emission type</option>
                  <option value="CO2">CO2 - Carbon Dioxide</option>
                  <option value="CH4">CH4 - Methane</option>
                  <option value="N2O">N2O - Nitrous Oxide</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.emissionType && (
                  <p className="text-sm text-destructive">{errors.emissionType.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register('amount', { valueAsNumber: true })}
                  />
                  {errors.amount && (
                    <p className="text-sm text-destructive">{errors.amount.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="unit">Unit *</Label>
                <select 
                  onChange={(e) => setValue('unit', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select unit</option>
                  <option value="tCO2e">tCO2e - Tonnes CO2 Equivalent</option>
                  <option value="kgCO2e">kgCO2e - Kilograms CO2 Equivalent</option>
                  <option value="MtCO2e">MtCO2e - Million Tonnes CO2 Equivalent</option>
                  <option value="OTHER">Other</option>
                </select>
                  {errors.unit && (
                    <p className="text-sm text-destructive">{errors.unit.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="measurementPeriodStart">Measurement Start *</Label>
                  <Input
                    id="measurementPeriodStart"
                    type="date"
                    {...register('measurementPeriodStart')}
                  />
                  {errors.measurementPeriodStart && (
                    <p className="text-sm text-destructive">{errors.measurementPeriodStart.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="measurementPeriodEnd">Measurement End *</Label>
                  <Input
                    id="measurementPeriodEnd"
                    type="date"
                    {...register('measurementPeriodEnd')}
                  />
                  {errors.measurementPeriodEnd && (
                    <p className="text-sm text-destructive">{errors.measurementPeriodEnd.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Information */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
            <CardDescription>
              Optional details and supporting documentation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Additional details about the emission measurement..."
                rows={4}
                {...register('description')}
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label>Supporting Documents</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Upload supporting documents (PDF, Excel, Word)
                </p>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.xlsx,.xls,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  Choose Files
                </Button>
              </div>

              {/* Uploaded Files */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <Label>Uploaded Files</Label>
                  <div className="space-y-2">
                    {uploadedFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <FileText className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-gray-500">
                              {((file.size || 0) / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(file.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex items-center justify-end space-x-4">
          <Link href="/emissions">
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Submitting...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Submit Emission Record
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
 