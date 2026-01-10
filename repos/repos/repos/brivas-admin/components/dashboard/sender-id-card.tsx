"use client"

import { Card, CardContent } from "@/components/ui/card"

export function SenderIDCard() {
  return (
    <Card className="w-full bg-white h-[500px]">
      <CardContent className="p-6 h-full flex flex-col">
        <h3 className="text-lg font-medium text-gray-600 mb-4">Most Used Sender IDs</h3>

        <div className="mb-4">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Demo-SID</h2>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-medium text-gray-600">56.23%</span>
            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full border border-green-200">
              +60% vs last month
            </span>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-end">
          <p className="text-gray-500 text-sm mb-3">Other most engaged SID</p>
          <div className="flex gap-2">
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
  )
}
