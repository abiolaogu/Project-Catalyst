"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, CheckCircle } from "lucide-react"
import { createAnalyticsStore } from "@/store/analytics-store"
import { useEffect } from "react"

// Sample data for rejected sender ID breakdown
const rejectedSenderData = [
  { name: "Invalid CAC", value: 25, color: "#a855f7", percentage: "00%" },
  { name: "NDPR missing", value: 40, color: "#3b82f6", percentage: "00%" },
  { name: "Lorem", value: 20, color: "#f97316", percentage: "00%" },
  { name: "Lorem", value: 15, color: "#10b981", percentage: "00%" },
]

export default function SenderIdInsights() {
  const { senderIdData, isLoadingSenderId, senderIdError, getSenderIdMetrics } = createAnalyticsStore()

  useEffect(() => {
    getSenderIdMetrics()
  }, [getSenderIdMetrics])

  const getMostUsedSender = () => {
    if (!senderIdData?.mostUsed || senderIdData.mostUsed.length === 0) {
      return { name: "Demo-SID", total: 0, percentage: "0%" }
    }
    const topSender = senderIdData.mostUsed[0]
    const totalMessages = senderIdData.mostUsed.reduce((sum, sender) => sum + sender.total, 0)
    const percentage = totalMessages > 0 ? ((topSender.total / totalMessages) * 100).toFixed(2) : "0"
    return {
      name: topSender.from,
      total: topSender.total,
      percentage: `${percentage}%`,
    }
  }

  const getOtherEngagedSenders = () => {
    if (!senderIdData?.mostUsed || senderIdData.mostUsed.length <= 1) {
      return [
        { name: "SID B", color: "#10b981" },
        { name: "SID C", color: "#a855f7" },
        { name: "SID D", color: "#f97316" },
      ]
    }

    const colors = ["#10b981", "#a855f7", "#f97316", "#3b82f6", "#f59e0b"]
    return senderIdData.mostUsed.slice(1, 4).map((sender, index) => ({
      name: sender.from,
      color: colors[index % colors.length],
    }))
  }

  const mostUsedSender = getMostUsedSender()
  const otherEngagedSIDs = getOtherEngagedSenders()

  if (isLoadingSenderId) {
    return (
      <div className="w-full max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rejected Sender ID Breakdown */}
         {/* <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Rejected Sender ID Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-4xl font-bold text-gray-900">40</div>

              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={rejectedSenderData} cx="50%" cy="50%" outerRadius={70} dataKey="value">
                      {rejectedSenderData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

          
              <div className="space-y-2">
                {rejectedSenderData.map((entry, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span className="text-sm text-gray-600">{entry.name}</span>
                    </div>
                    <span className="text-sm font-medium">{entry.percentage}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Most Used Sender IDs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Most Used Sender IDs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Main Sender ID */}
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{mostUsedSender.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-gray-700">{mostUsedSender.percentage}</span>
                  <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {mostUsedSender.total.toLocaleString()} messages
                  </Badge>
                </div>
              </div>

              {/* Other Engaged SIDs */}
              <div>
                <h4 className="text-sm font-medium text-gray-600 mb-3">Other most engaged SID</h4>
                <div className="flex gap-2">
                  {otherEngagedSIDs.map((sid, index) => (
                    <Badge key={index} variant="outline" className="bg-gray-50" style={{ borderColor: sid.color }}>
                      <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: sid.color }} />
                      {sid.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Approved SID */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Total Approved SID
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-4xl font-bold text-gray-900">
                {senderIdData?.totalApproved?.toLocaleString() || "0"}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-gray-700">Active SIDs</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Approved
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
