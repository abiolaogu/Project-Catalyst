"use client"

import { Card, CardContent } from "@/components/ui/card"

export function DashboardCards() {
  return (
    <div className="flex flex-col gap-6 w-full max-w-lg mx-auto">
      {/* Sender ID Card - Top */}
      <Card className="w-full bg-white h-[350px]">
        <CardContent className="p-6 h-full flex flex-col">
          <h3 className="text-lg font-medium text-gray-600 mb-4">Most Used Sender IDs</h3>

          <div className="mb-4">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Demo-SID</h2>
            <div className="flex items-center gap-3">
              <span className="text-xl font-medium text-gray-600">56.23%</span>
              <span className="px-3 py-1.5 bg-green-100 text-green-700 text-sm font-medium rounded-full border border-green-200">
                +60% vs last month
              </span>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-end">
            <p className="text-gray-500 text-sm mb-3">Other most engaged SID</p>
            <div className="flex gap-2 flex-wrap">
              <span className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                SID B
              </span>
              <span className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                SID C
              </span>
              <span className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                SID D
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pie Chart Card - Bottom */}
      <Card className="w-full bg-white h-[350px]">
        <CardContent className="p-6 h-full flex flex-col justify-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <svg width="160" height="160" viewBox="0 0 200 200">
                {/* Green section (Sent 41.5%) */}
                <path d="M 100 100 L 100 20 A 80 80 0 0 1 180 100 Z" fill="#10B981" className="drop-shadow-sm" />
                {/* Purple section (Received 80.00%) */}
                <path d="M 100 100 L 180 100 A 80 80 0 1 1 100 20 Z" fill="#8B5CF6" className="drop-shadow-sm" />

                {/* Text inside pie chart sections */}
                <text x="130" y="65" textAnchor="middle" className="fill-white text-sm font-medium">
                  Sent
                </text>
                <text x="130" y="78" textAnchor="middle" className="fill-white text-sm font-medium">
                  41.5%
                </text>

                <text x="70" y="130" textAnchor="middle" className="fill-white text-sm font-medium">
                  Received
                </text>
                <text x="70" y="143" textAnchor="middle" className="fill-white text-sm font-medium">
                  80.00%
                </text>
              </svg>
            </div>
          </div>

          {/* Pie Chart Legend */}
          <div className="flex justify-center gap-6 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-sm text-gray-600">Sent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-sm text-gray-600">Received</span>
            </div>
          </div>

          {/* Service Usage Over Time Header */}
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Service Usage Over Time</h3>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
