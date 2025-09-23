'use client'

import { useState } from 'react'

interface CompanyBuyerProfileProps {
  profile: any
  isEditing: boolean
  onSave: (data: any) => void
}

export default function CompanyBuyerProfile({ profile, isEditing, onSave }: CompanyBuyerProfileProps) {
  const [purchases, setPurchases] = useState([
    {
      id: '1',
      listingId: 'listing-123',
      projectName: 'Solar Farm Project Alpha',
      quantity: 500,
      pricePerCredit: 15.50,
      totalAmount: 7750,
      purchaseDate: '2024-03-01',
      status: 'COMPLETED',
      retired: true,
      retirementDate: '2024-03-05',
      retirementReason: 'Corporate sustainability goals Q1 2024',
    },
    {
      id: '2',
      listingId: 'listing-456',
      projectName: 'Forest Conservation Initiative',
      quantity: 1000,
      pricePerCredit: 12.25,
      totalAmount: 12250,
      purchaseDate: '2024-02-15',
      status: 'COMPLETED',
      retired: false,
      retirementDate: null,
      retirementReason: null,
    },
  ])

  const [retirementRequests, setRetirementRequests] = useState([
    {
      id: '1',
      credits: 250,
      reason: 'Annual carbon neutrality commitment',
      status: 'PENDING_AUDIT',
      requestDate: '2024-03-10',
      estimatedCompletion: '2024-03-20',
    },
  ])

  const totalPurchased = purchases.reduce((sum, p) => sum + p.quantity, 0)
  const totalSpent = purchases.reduce((sum, p) => sum + p.totalAmount, 0)
  const totalRetired = purchases.filter(p => p.retired).reduce((sum, p) => sum + p.quantity, 0)
  const availableCredits = totalPurchased - totalRetired

  return (
    <div className="space-y-6">
      {/* Purchase Statistics */}
      <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Carbon Credit Portfolio</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{totalPurchased.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total Credits Purchased</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{totalRetired.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Credits Retired</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{availableCredits.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Available Credits</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">${totalSpent.toLocaleString()}</div>
            <div className="text-sm text-gray-600">Total Investment</div>
          </div>
        </div>
      </div>

      {/* Sustainability Goals */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sustainability Goals</h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">2024 Carbon Neutrality Goal</span>
              <span className="text-sm text-gray-500">2,000 credits target</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${(totalRetired / 2000) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {totalRetired} / 2,000 credits retired ({Math.round((totalRetired / 2000) * 100)}%)
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Quarterly Retirement Target</span>
              <span className="text-sm text-gray-500">500 credits target</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${(250 / 500) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              250 / 500 credits retired this quarter (50%)
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/marketplace"
            className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
          >
            Browse Marketplace
          </a>
          <a
            href="/retirement/request"
            className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
          >
            Retire Credits
          </a>
          <a
            href="/certificates"
            className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm font-medium"
          >
            View Certificates
          </a>
        </div>
      </div>

      {/* Purchase History */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Purchase History</h3>
        <div className="space-y-4">
          {purchases.map((purchase) => (
            <div key={purchase.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">{purchase.projectName}</h4>
                  <p className="text-sm text-gray-600">
                    {purchase.quantity.toLocaleString()} credits @ ${purchase.pricePerCredit} each
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-gray-900">
                    ${purchase.totalAmount.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">
                    {new Date(purchase.purchaseDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    purchase.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                    purchase.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {purchase.status}
                  </span>
                  {purchase.retired && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      Retired
                    </span>
                  )}
                </div>
                <div className="flex space-x-3">
                  <a
                    href={`/marketplace/listings/${purchase.listingId}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Listing
                  </a>
                  {!purchase.retired && (
                    <a
                      href={`/retirement/request?credits=${purchase.quantity}`}
                      className="text-green-600 hover:text-green-800 text-sm font-medium"
                    >
                      Retire Credits
                    </a>
                  )}
                  {purchase.retired && (
                    <a
                      href={`/certificates/retirement/${purchase.id}`}
                      className="text-purple-600 hover:text-purple-800 text-sm font-medium"
                    >
                      View Certificate
                    </a>
                  )}
                </div>
              </div>
              
              {purchase.retired && purchase.retirementReason && (
                <div className="mt-3 p-3 bg-gray-50 rounded-md">
                  <div className="text-sm text-gray-600">Retirement Reason:</div>
                  <div className="text-sm text-gray-900">{purchase.retirementReason}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Retired on {new Date(purchase.retirementDate!).toLocaleDateString()}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pending Retirement Requests */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Retirement Requests</h3>
        <div className="space-y-4">
          {retirementRequests.map((request) => (
            <div key={request.id} className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-lg font-medium text-gray-900">
                    {request.credits.toLocaleString()} Credits
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">{request.reason}</p>
                  <div className="text-xs text-gray-500">
                    Requested: {new Date(request.requestDate).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-gray-500">
                    Est. Completion: {new Date(request.estimatedCompletion).toLocaleDateString()}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  request.status === 'PENDING_AUDIT' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'APPROVED' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {request.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
          
          {retirementRequests.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
              <p className="text-gray-500 mb-4">No pending retirement requests</p>
              <a
                href="/retirement/request"
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
              >
                Create Retirement Request
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
