"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, BarChart, Bar } from "recharts"
import { Download, MessageSquare, Phone, Mail, Server } from "lucide-react"
import { useEffect } from "react"
import { createAnalyticsStore } from "@/store/analytics-store" // Adjust this path to your actual store location
import { createDashboardSlice } from "@/store/dashboard-store"

// Sample data for the line chart (weekly usage)
const weeklyUsageData = [
  { day: "Sun", smsOtp: 20, flashCall: 15, bulkSms: 25, selfHosted: 30 },
  { day: "Mon", smsOtp: 35, flashCall: 28, bulkSms: 40, selfHosted: 45 },
  { day: "Tue", smsOtp: 45, flashCall: 35, bulkSms: 30, selfHosted: 50 },
  { day: "Wed", smsOtp: 30, flashCall: 40, bulkSms: 35, selfHosted: 40 },
  { day: "Thu", smsOtp: 25, flashCall: 45, bulkSms: 50, selfHosted: 35 },
  { day: "Fri", smsOtp: 40, flashCall: 30, bulkSms: 45, selfHosted: 55 },
  { day: "Sat", smsOtp: 20, flashCall: 25, bulkSms: 30, selfHosted: 25 },
]

// Sample data for the pie chart
const deliveryData = [
  { name: "Invalid numbers", value: 60.5, color: "#9ca3af" },
  { name: "Inactive users", value: 39.5, color: "#d1d5db" },
]

// Sample data for the bar chart
const mostUsedServicesData = [
  { name: "SMS OTP", value: 60, color: "#a855f7" },
  { name: "Bulk SMS", value: 45, color: "#3b82f6" },
  { name: "Flash Call", value: 50, color: "#f97316" },
  { name: "Self Hosted", value: 55, color: "#10b981" },
]

const services = [
  {
    name: "SMS OTP",
    icon: MessageSquare,
    percentage: "0.00%",
    color: "#a855f7",
  },

  {
    name: "Bulk SMS",
    icon: Mail,
    percentage: "0.00%",
    color: "#3b82f6",
  },
  {
    name: "Self Hosted",
    icon: Server,
    percentage: "0.00%",
    color: "#10b981",
  },
]

export default function ServiceUsageMetrics() {
  const {
    totalDeliveryRate,
    deliveryLineGraph,
    deliveryBarGraph,
    isLoadingDelivery,
    deliveryError,
    getServiceMetrics,
     serviceUsageMetrics,
    isLoading: isLoadingServiceUsage,
    error: serviceUsageError,
    fetchServiceUsageMetrics,
  } = createAnalyticsStore()

  // const {
  //   serviceUsageMetrics,
  //   isLoading: isLoadingServiceUsage,
  //   error: serviceUsageError,
  //   fetchServiceUsageMetrics,
  // } = createDashboardSlice()

  useEffect(() => {
    getServiceMetrics()
    fetchServiceUsageMetrics()
  }, [getServiceMetrics, fetchServiceUsageMetrics])

  const transformLineGraphData = () => {
    if (!deliveryLineGraph) return weeklyUsageData // Fallback to sample data

    // Collect all unique dates from all services
    const allDates = new Set<string>()
    Object.values(deliveryLineGraph).forEach((serviceData: Array<{ date: string; count: number }>) => {
      serviceData.forEach((item) => allDates.add(item.date))
    })

    // Sort dates chronologically
    const sortedDates = Array.from(allDates).sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

    // Transform data for chart
    return sortedDates
      .map((date) => {
        const dataPoint: any = {
          date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        }

        // Map each service's data for this date
        if (deliveryLineGraph["SMS OTP"]) {
          const smsOtpItem = deliveryLineGraph["SMS OTP"].find((d: { date: string; count: number }) => d.date === date)
          dataPoint.smsOtp = smsOtpItem ? smsOtpItem.count : 0
        }

        if (deliveryLineGraph["SELF HOSTED"]) {
          const selfHostedItem = deliveryLineGraph["SELF HOSTED"].find(
            (d: { date: string; count: number }) => d.date === date,
          )
          dataPoint.selfHosted = selfHostedItem ? selfHostedItem.count : 0
        }

        if (deliveryLineGraph["bulk SMS"]) {
          const bulkSmsItem = deliveryLineGraph["bulk SMS"].find(
            (d: { date: string; count: number }) => d.date === date,
          )
          dataPoint.bulkSms = bulkSmsItem ? bulkSmsItem.count : 0
        }

        return dataPoint
      })
      .slice(-30) // Show last 30 data points for better visibility
  }

   const transformBarGraphData = () => {
    if (!deliveryBarGraph) return mostUsedServicesData // Fallback to sample data

    const serviceColors :Record<string, string> =  {
      "SMS OTP": "#a855f7",
      "bulk SMS": "#3b82f6",
      "SELF HOSTED": "#10b981",
    }

    return Object.entries(deliveryBarGraph).map(([name, value]) => ({
      name: name === "bulk SMS" ? "Bulk SMS" : name === "SELF HOSTED" ? "Self Hosted" : name,
      value,
      color: serviceColors[name] || "#6b7280",
    }))
  }

  const getServiceValues = () => {
    if (!deliveryBarGraph) return services // Fallback to sample data

    return services.map((service) => {
      let apiServiceName = service.name
      if (service.name === "Bulk SMS") apiServiceName = "bulk SMS"
      if (service.name === "Self Hosted") apiServiceName = "SELF HOSTED"

      const value = (deliveryBarGraph as Record<string, number>)[apiServiceName] || 0

      return {
        ...service,
        percentage: value.toString(), // Display actual values instead of percentages
      }
    })
  }

  const getTopSectionServices = () => {
    if (!serviceUsageMetrics || serviceUsageMetrics.length === 0) {
      // Fallback to sample data while loading
      return services
    }

    return serviceUsageMetrics.map((metric) => ({
      name: metric.name,
      icon: metric.icon,
      percentage: metric.percentage,
      color: metric.color,
    }))
  }

  const lineChartData = transformLineGraphData()
  const barChartData = transformBarGraphData()
  const servicesWithValues = getServiceValues() // Renamed from servicesWithPercentages
  const currentDeliveryRate = totalDeliveryRate || 0
  const isLoading = isLoadingDelivery || isLoadingServiceUsage
    const topSectionServices = getTopSectionServices() // New data for top section

  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-80 bg-gray-200 rounded"></div>
            <div className="h-80 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Services usage heatmap</h1>
        <Button variant="outline" size="sm" className="text-gray-600 bg-transparent">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Top Section: Service Metrics + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        {/* Service Metrics - Takes 3 columns */}
        <div className="lg:col-span-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {topSectionServices.map((service, index) => {
              const IconComponent = service.icon
              return (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg" style={{ backgroundColor: `${service.color}20` }}>
                        <IconComponent className="h-4 w-4" style={{ color: service.color }} />
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">{service.name}</p>
                        <p className="text-lg font-bold text-gray-900">{service.percentage}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom Section: Line Chart + Most Used Services */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart with Delivery Rate - Takes 2 columns */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              {/* Delivery Rate positioned within the chart area */}
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-1">Delivery rate</p>
                <p className="text-2xl font-bold text-gray-900">{currentDeliveryRate.toLocaleString()}</p>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <XAxis dataKey="date" axisLine={false} tickLine={false} className="text-xs" />
                    <YAxis axisLine={false} tickLine={false} className="text-xs" />
                    <Line type="monotone" dataKey="smsOtp" stroke="#a855f7" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="selfHosted" stroke="#10b981" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="bulkSms" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                  <span className="text-xs text-gray-600">SMS OTP</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs text-gray-600">Self Hosted</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-xs text-gray-600">Bulk SMS</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Most Used Services - Takes 1 column */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-blue-600 border border-blue-200 bg-blue-50 rounded p-2">
                Most Used Services
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="h-32 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                    <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                      {barChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Service Legend with Values */}
              <div className="space-y-2">
                {servicesWithValues.map((service, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: service.color }} />
                      <span className="text-xs text-gray-600">{service.name}</span>
                    </div>
                    <span className="text-xs font-medium">{service.percentage}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}