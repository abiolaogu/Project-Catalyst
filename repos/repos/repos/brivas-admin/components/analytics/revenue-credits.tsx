"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, BarChart, Bar, Cell } from "recharts"
import { ChevronDown, Download, TrendingUp } from "lucide-react"
import { createAnalyticsStore } from "@/store/analytics-store"

export default function RevenueCredits() {
  const [purchasedPeriod, setPurchasedPeriod] = useState("This Week")
  const [usedPeriod, setUsedPeriod] = useState("This Week")

  const {
    totalRevenue,
    topRevenueBuyers,
    isRevenueLoading,
    getRevenueCredit,
    creditsGraphData,
    isLoadingCreditsGraph,
    getCreditsGraph,
    creditsBarData,
    isLoadingCreditsBar,
    getCreditsBar,
  } = createAnalyticsStore()

  useEffect(() => {
    console.log("[v0] Fetching credit data...")
    getRevenueCredit()
    getCreditsGraph()
    getCreditsBar()
  }, [getRevenueCredit, getCreditsGraph, getCreditsBar])

  const transformedGraphData = creditsGraphData.map((item) => {
    console.log("[v0] Transforming graph item:", item)
    return {
      day: new Date(item.date).toLocaleDateString("en-US", { weekday: "short" }),
      value: item.total, // Changed from selfHosted to value for clarity
    }
  })

  console.log("[v0] Transformed graph data:", transformedGraphData)

  const revenueByServiceData = creditsBarData
    ? [
        { name: "SMS OTP", value: creditsBarData.sms_otp, color: "#a855f7" },
        { name: "Bulk SMS", value: creditsBarData.bulk_sms, color: "#3b82f6" },
        { name: "SMS Content", value: creditsBarData.sms_content, color: "#f97316" },
      ]
    : []

  const topSpenders = topRevenueBuyers.map((buyer, index) => ({
    name: `${buyer.first_name} ${buyer.last_name}`,
    credits: buyer.amountTransacted,
    avatar: "/placeholder.svg?height=32&width=32",
    progress: index === 0 ? 100 : Math.round((buyer.amountTransacted / topRevenueBuyers[0]?.amountTransacted) * 100),
  }))

  const topBuyers = topRevenueBuyers.slice(0, 3).map((buyer) => `${buyer.first_name} ${buyer.last_name}`)
  const topSellers = topRevenueBuyers.slice(0, 3).map((buyer) => `${buyer.first_name} ${buyer.last_name}`)

  if (isRevenueLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Top Metrics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Credits Purchased */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Credits Purchased</h3>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-gray-600">
                    {purchasedPeriod}
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setPurchasedPeriod("This Week")}>This Week</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPurchasedPeriod("Last Week")}>Last Week</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPurchasedPeriod("This Month")}>This Month</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-bold text-green-600">{totalRevenue.toLocaleString()}</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-gray-900">56.23%</span>
                <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +40% vs last week
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credits Used - keeping placeholder for now */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Credits Used</h3>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-gray-600">
                    {usedPeriod}
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => setUsedPeriod("This Week")}>This Week</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setUsedPeriod("Last Week")}>Last Week</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setUsedPeriod("This Month")}>This Month</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-bold text-red-600">65,000</p>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-gray-900">43.12%</span>
                <Badge variant="secondary" className="bg-red-100 text-red-700 border-red-200">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +25% vs last week
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Buyers and Sellers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-3">Top buyers</h4>
          <div className="flex gap-2">
            {topBuyers.map((buyer, index) => (
              <Badge key={index} variant="outline" className="bg-gray-50">
                {buyer}
              </Badge>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-3">Top sellers</h4>
          <div className="flex gap-2">
            {topSellers.map((seller, index) => (
              <Badge key={index} variant="outline" className="bg-gray-50">
                {seller}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Top Users by Spend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Top Users by spend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topSpenders.map((user, index) => (
              <div key={index} className="flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                  <AvatarFallback>
                    {user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{user.name}</p>
                  <div className="mt-1">
                    <Progress value={user.progress} className="h-2" />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{user.credits.toLocaleString()} Credits</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credit Recharge Patterns */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold">Credit Recharge Patterns</CardTitle>
              <Button variant="outline" size="sm" className="text-gray-600 bg-transparent">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                {isLoadingCreditsGraph ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="animate-pulse text-gray-500">Loading chart...</div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={transformedGraphData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        className="text-xs"
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis axisLine={false} tickLine={false} className="text-xs" tick={{ fontSize: 12 }} />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: "#10b981", strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-xs text-gray-600">Recharge pattern for all services</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Revenue by Service Type */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Revenue by Service Type</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByServiceData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                      {revenueByServiceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="text-xs text-gray-600">SMS OTP</span>
                  </div>
                  <span className="text-xs font-medium">{creditsBarData?.sms_otp?.toFixed(2) || "0.00"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-xs text-gray-600">Bulk SMS</span>
                  </div>
                  <span className="text-xs font-medium">{creditsBarData?.bulk_sms?.toFixed(2) || "0.00"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    <span className="text-xs text-gray-600">SMS Content</span>
                  </div>
                  <span className="text-xs font-medium">{creditsBarData?.sms_content?.toFixed(2) || "0.00"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
