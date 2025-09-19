'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/lib/auth-store'
import { apiService } from '@/lib/api-service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, ArrowLeft, Upload, FileText, DollarSign, Calendar } from 'lucide-react'
import Link from 'next/link'

const listingSchema = z.object({
  projectName: z.string().min(3, 'Project name must be at least 3 characters'),
  methodology: z.string().min(1, 'Please select a methodology'),
  country: z.string().min(1, 'Please select a country'),
  vintage: z.string().min(4, 'Please enter a valid vintage year'),
  amount: z.number().min(1, 'Amount must be at least 1'),
  pricePerCredit: z.number().min(0.01, 'Price must be at least $0.01'),
  listingType: z.string().min(1, 'Please select a listing type'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  endDate: z.string().optional(),
  minimumBid: z.number().optional(),
})

type ListingForm = z.infer<typeof listingSchema>

const methodologies = [
  'VCS-VM-001: Renewable Energy',
  'VCS-VM-002: Energy Efficiency',
  'VCS-VM-003: Forest Management',
  'VCS-VM-004: Agriculture',
  'VCS-VM-005: Waste Management',
  'VCS-VM-006: Transportation',
  'VCS-VM-007: Water Management',
  'VCS-VM-008: Soil Carbon',
]

const countries = [
  'United States',
  'Canada',
  'United Kingdom',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'Netherlands',
  'Sweden',
  'Norway',
  'Brazil',
  'India',
  'China',
  'Japan',
  'Australia',
  'South Africa',
  'Mexico',
  'Chile',
  'Colombia',
  'Peru',
]

const listingTypes = [
  { value: 'FIXED_PRICE', label: 'Fixed Price' },
  { value: 'AUCTION', label: 'Auction' },
]

export default function MarketplaceCreatePage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ListingForm>({
    resolver: zodResolver(listingSchema),
  })

  const selectedListingType = watch('listingType')
  const amount = watch('amount') || 0
  const pricePerCredit = watch('pricePerCredit') || 0
  const totalPrice = amount * pricePerCredit

  const onSubmit = async (data: ListingForm) => {
    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const listingData = {
        ...data,
        sellerId: user?.id,
        sellerName: `${user?.firstName} ${user?.lastName}`,
        totalPrice: totalPrice,
        status: 'ACTIVE',
        documents: uploadedFiles.map(file => ({
          name: file.name,
          type: file.type,
          size: file.size,
        })),
      }

      const response = await apiService.createListing(listingData)
      
      if (response.success) {
        setSuccess('Listing created successfully!')
        setTimeout(() => {
          router.push('/marketplace')
        }, 2000)
      } else {
        throw new Error(response.message || 'Failed to create listing')
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create listing. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setUploadedFiles(prev => [...prev, ...files])
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p className="text-muted-foreground mb-8">
          Please log in to create a listing
        </p>
        <Link href="/login">
          <Button>Login</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link href="/marketplace">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Marketplace
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Create New Listing</h1>
          <p className="text-muted-foreground">
            List your carbon credits for sale on the marketplace
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Listing Information</CardTitle>
            <CardDescription>
              Provide details about your carbon credit listing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="projectName">Project Name *</Label>
              <Input
                id="projectName"
                placeholder="Solar Farm Project Alpha"
                {...register('projectName')}
              />
              {errors.projectName && (
                <p className="text-sm text-destructive">{errors.projectName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe your carbon credits and project..."
                rows={4}
                {...register('description')}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="methodology">Methodology *</Label>
                <Select onValueChange={(value) => setValue('methodology', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select methodology" />
                  </SelectTrigger>
                  <SelectContent>
                    {methodologies.map((method) => (
                      <SelectItem key={method} value={method}>
                        {method}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.methodology && (
                  <p className="text-sm text-destructive">{errors.methodology.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Select onValueChange={(value) => setValue('country', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.country && (
                  <p className="text-sm text-destructive">{errors.country.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="vintage">Vintage Year *</Label>
              <Input
                id="vintage"
                type="number"
                placeholder="2023"
                min="2000"
                max="2030"
                {...register('vintage', { valueAsNumber: false })}
              />
              {errors.vintage && (
                <p className="text-sm text-destructive">{errors.vintage.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pricing and Amount */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing & Amount</CardTitle>
            <CardDescription>
              Set the price and quantity for your carbon credits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="amount">Number of Credits *</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="1000"
                  min="1"
                  {...register('amount', { valueAsNumber: true })}
                />
                {errors.amount && (
                  <p className="text-sm text-destructive">{errors.amount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pricePerCredit">Price per Credit (USD) *</Label>
                <Input
                  id="pricePerCredit"
                  type="number"
                  placeholder="15.50"
                  min="0.01"
                  step="0.01"
                  {...register('pricePerCredit', { valueAsNumber: true })}
                />
                {errors.pricePerCredit && (
                  <p className="text-sm text-destructive">{errors.pricePerCredit.message}</p>
                )}
              </div>
            </div>

            {totalPrice > 0 && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Price:</span>
                  <span className="text-lg font-bold">${(totalPrice || 0).toLocaleString()}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Listing Type */}
        <Card>
          <CardHeader>
            <CardTitle>Listing Type</CardTitle>
            <CardDescription>
              Choose how you want to sell your credits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="listingType">Listing Type *</Label>
              <Select onValueChange={(value) => setValue('listingType', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select listing type" />
                </SelectTrigger>
                <SelectContent>
                  {listingTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.listingType && (
                <p className="text-sm text-destructive">{errors.listingType.message}</p>
              )}
            </div>

            {selectedListingType === 'AUCTION' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="endDate">Auction End Date</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    {...register('endDate')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="minimumBid">Minimum Bid (USD)</Label>
                  <Input
                    id="minimumBid"
                    type="number"
                    placeholder="10.00"
                    min="0.01"
                    step="0.01"
                    {...register('minimumBid', { valueAsNumber: true })}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Document Upload */}
        <Card>
          <CardHeader>
            <CardTitle>Supporting Documents</CardTitle>
            <CardDescription>
              Upload documents to support your listing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <Label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-gray-900">
                      Upload supporting documents
                    </span>
                    <span className="mt-1 block text-sm text-gray-500">
                      PDF, DOC, DOCX, XLS, XLSX files up to 10MB each
                    </span>
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <Label>Uploaded Files</Label>
                <div className="space-y-2">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
                        onClick={() => removeFile(index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error/Success Messages */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert>
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Submit Button */}
        <div className="flex justify-end space-x-4">
          <Link href="/marketplace">
            <Button variant="outline" type="button">
              Cancel
            </Button>
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Listing...
              </>
            ) : (
              'Create Listing'
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
