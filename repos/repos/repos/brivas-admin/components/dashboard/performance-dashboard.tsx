// "use client"

// import { useState, useEffect } from "react"
// import Image from "next/image"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Info, ChevronDown, TrendingUp, CheckCircle, Download } from "lucide-react"
// import { useDashboard } from "@/store/index"
// import { Skeleton } from "@/components/ui/skeleton"
// import { toast } from "sonner"
// import { useDashboardData } from "@/hooks/use-brivas-admin"
// import {
//   ResponsiveContainer,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   BarChart,
//   Bar,
//   Cell,
// } from "recharts"
// import { createAnalyticsStore } from "@/store/analytics-store"

// type TimePeriod = "7" | "30" | "60"

// // Service icons mapping
// const serviceIcons: Record<string, { icon: string; iconBg: string }> = {
//   "SMS OTP": {
//     icon: "/assets/images/sms-otp.svg",
//     iconBg: "bg-purple-100",
//   },
//   "Flash Call": {
//     icon: "/assets/images/flash-call.svg",
//     iconBg: "bg-blue-100",
//   },
//   "Bulk SMS": {
//     icon: "/assets/images/bulk-sms.svg",
//     iconBg: "bg-gray-100",
//   },
//   "USSD Pull": {
//     icon: "/assets/images/ussd-pull.svg",
//     iconBg: "bg-green-100",
//   },
//   "Voice OTP": {
//     icon: "/assets/images/voice-otp.svg",
//     iconBg: "bg-orange-100",
//   },
//   "Email OTP": {
//     icon: "/assets/images/email-otp.svg",
//     iconBg: "bg-red-100",
//   },
// }

// // Normalize API keys → display names
// const serviceNameMap: Record<string, string> = {
//   "sms-otp": "SMS OTP",
//   "flash-call": "Flash Call",
//   "bulk-sms": "Bulk SMS",
//   "ussd-pull": "USSD Pull",
//   "voice-otp": "Voice OTP",
//   "email-otp": "Email OTP",
// }

// // Default services (fallback if API doesn't return data)
// const defaultServices = [
//   {
//     name: "SMS OTP",
//     usage: "0.00%",
//     icon: "/assets/images/sms-otp.svg",
//     iconBg: "bg-purple-100",
//   },
//   {
//     name: "Flash Call",
//     usage: "0.00%",
//     icon: "/assets/images/flash-call.svg",
//     iconBg: "bg-blue-100",
//   },
//   {
//     name: "Bulk SMS",
//     usage: "0.00%",
//     icon: "/assets/images/bulk-sms.svg",
//     iconBg: "bg-gray-100",
//   },
//   {
//     name: "USSD Pull",
//     usage: "0.00%",
//     icon: "/assets/images/ussd-pull.svg",
//     iconBg: "bg-green-100",
//   },
// ]

// export default function DashboardComponent() {
//   const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("7")

//   const dashBoardData = useDashboardData()
//   const { 
//     topMetrics, 
//     serviceUsageMetrics, 
//     isLoading, 
//     error, 
//     fetchTopMetrics, 
//     fetchServiceUsageMetrics,
//     clearError,
//     // Delivery analytics
//     // totalDeliveryRate,
//     // deliveryBarGraph,
//     // isLoadingDelivery,
//     // deliveryError
//   } = useDashboard()

//   // const {
//   //   totalDeliveryRate,
 
//   //   deliveryBarGraph,
//   //   isLoadingDelivery,
//   //   deliveryError,
//   //     serviceUsageMetrics,
//   //   isLoading: isLoadingServiceUsage,
//   //   error: serviceUsageError,
//   //   fetchServiceUsageMetrics,
//   // } = createAnalyticsStore()



//   // Sender ID analytics
//   const { senderIdData, isLoadingSenderId, senderIdError, deliveryBarGraph,  totalDeliveryRate, isLoadingDelivery, deliveryLineGraph, getSenderIdMetrics, getServiceMetrics } = createAnalyticsStore()
 

//   const periods: { value: TimePeriod; label: string }[] = [
//     { value: "7", label: "7 Days" },
//     { value: "30", label: "30 Days" },
//     { value: "60", label: "60 Days" },
//   ]

//   const weeklyUsageData = [
//   { day: "Sun", smsOtp: 20, flashCall: 15, bulkSms: 25, selfHosted: 30 },
//   { day: "Mon", smsOtp: 35, flashCall: 28, bulkSms: 40, selfHosted: 45 },
//   { day: "Tue", smsOtp: 45, flashCall: 35, bulkSms: 30, selfHosted: 50 },
//   { day: "Wed", smsOtp: 30, flashCall: 40, bulkSms: 35, selfHosted: 40 },
//   { day: "Thu", smsOtp: 25, flashCall: 45, bulkSms: 50, selfHosted: 35 },
//   { day: "Fri", smsOtp: 40, flashCall: 30, bulkSms: 45, selfHosted: 55 },
//   { day: "Sat", smsOtp: 20, flashCall: 25, bulkSms: 30, selfHosted: 25 },
// ]

//   // Fetch data on mount
//   useEffect(() => {
//     const fetchDashboardData = async () => {
//       try {
//         await Promise.all([
//           fetchTopMetrics(), 
//           fetchServiceUsageMetrics(),
//           getSenderIdMetrics(),
//           getServiceMetrics()
//         ])
//       } catch (err) {
//         console.error("Failed to fetch dashboard data:", err)
//         toast.error("Failed to load dashboard data")
//       }
//     }

//     fetchDashboardData()
//   }, [fetchTopMetrics, fetchServiceUsageMetrics, getSenderIdMetrics, getServiceMetrics])

//   // Clear error when unmounting
//   useEffect(() => {
//     return () => clearError()
//   }, [clearError])

//   // Format numbers
//   const formatNumber = (num: number | undefined): string => {
//     if (num === undefined || num === null) return "—"
//     return num.toLocaleString()
//   }

//   // Convert API object -> array
//   let serviceMetricsArr: { name: string; value: number }[] = []
//   if (serviceUsageMetrics) {
//     serviceMetricsArr = Object.entries(serviceUsageMetrics).map(([key, value]) => ({
//       name: serviceNameMap[key] || key, // normalize for icon lookup
//       value: Number(value),
//     }))
//   }

//   // Sender ID functions
//   const getMostUsedSender = () => {
//     if (!senderIdData?.mostUsed || senderIdData.mostUsed.length === 0) {
//       return { name: "Demo-SID", total: 0, percentage: "0%" }
//     }
//     const topSender = senderIdData.mostUsed[0]
//     const totalMessages = senderIdData.mostUsed.reduce((sum, sender) => sum + sender.total, 0)
//     const percentage = totalMessages > 0 ? ((topSender.total / totalMessages) * 100).toFixed(2) : "0"
//     return {
//       name: topSender.from,
//       total: topSender.total,
//       percentage: `${percentage}%`,
//     }
//   }

//   const getOtherEngagedSenders = () => {
//     if (!senderIdData?.mostUsed || senderIdData.mostUsed.length <= 1) {
//       return [
//         { name: "SID B", color: "#10b981" },
//         { name: "SID C", color: "#a855f7" },
//         { name: "SID D", color: "#f97316" },
//       ]
//     }

//     const colors = ["#10b981", "#a855f7", "#f97316", "#3b82f6", "#f59e0b"]
//     return senderIdData.mostUsed.slice(1, 4).map((sender, index) => ({
//       name: sender.from,
//       color: colors[index % colors.length],
//     }))
//   }

//   // Helper functions for transforming delivery data
//   // const transformLineGraphData = () => {
//   //   if (!deliveryLineGraph) return [
//   //     { date: "Mar 1", smsOtp: 5, bulkSms: 20, selfHosted: 200 },
//   //     { date: "Mar 7", smsOtp: 10, bulkSms: 15, selfHosted: 300 },
//   //     { date: "Mar 15", smsOtp: 20, bulkSms: 40, selfHosted: 450 },
//   //     { date: "Apr 1", smsOtp: 8, bulkSms: 12, selfHosted: 50 },
//   //     { date: "May 1", smsOtp: 3, bulkSms: 60, selfHosted: 100 },
//   //   ];

//   //   // Collect all unique dates
//   //   const allDates = new Set<string>();
//   //   Object.values(deliveryLineGraph).forEach((serviceData: any) => {
//   //     serviceData.forEach((item: any) => allDates.add(item.date));
//   //   });

//   //   // Sort dates chronologically
//   //   const sortedDates = Array.from(allDates).sort((a, b) => 
//   //     new Date(a).getTime() - new Date(b).getTime()
//   //   );

//   //   // Transform data for chart
//   //   return sortedDates.map((date) => {
//   //     const dataPoint: any = {
//   //       date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
//   //     };

//   //     // Map each service's data for this date
//   //     if (deliveryLineGraph["SMS OTP"]) {
//   //       const smsOtpItem = deliveryLineGraph["SMS OTP"].find((d: any) => d.date === date);
//   //       dataPoint.smsOtp = smsOtpItem ? smsOtpItem.count : 0;
//   //     }

//   //     if (deliveryLineGraph["SELF HOSTED"]) {
//   //       const selfHostedItem = deliveryLineGraph["SELF HOSTED"].find((d: any) => d.date === date);
//   //       dataPoint.selfHosted = selfHostedItem ? selfHostedItem.count : 0;
//   //     }

//   //     if (deliveryLineGraph["bulk SMS"]) {
//   //       const bulkSmsItem = deliveryLineGraph["bulk SMS"].find((d: any) => d.date === date);
//   //       dataPoint.bulkSms = bulkSmsItem ? bulkSmsItem.count : 0;
//   //     }

//   //     return dataPoint;
//   //   }).slice(-30); // Show last 30 data points
//   // };
  
//   const transformLineGraphData = () => {
//     if (!deliveryLineGraph) return weeklyUsageData // Fallback to sample data

//     // Collect all unique dates from all services
//     const allDates = new Set<string>()
//     Object.values(deliveryLineGraph).forEach((serviceData: Array<{ date: string; count: number }>) => {
//       serviceData.forEach((item) => allDates.add(item.date))
//     })

//     // Sort dates chronologically
//     const sortedDates = Array.from(allDates).sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

//     // Transform data for chart
//     return sortedDates
//       .map((date) => {
//         const dataPoint: any = {
//           date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
//         }

//         // Map each service's data for this date
//         if (deliveryLineGraph["SMS OTP"]) {
//           const smsOtpItem = deliveryLineGraph["SMS OTP"].find((d: { date: string; count: number }) => d.date === date)
//           dataPoint.smsOtp = smsOtpItem ? smsOtpItem.count : 0
//         }

//         if (deliveryLineGraph["SELF HOSTED"]) {
//           const selfHostedItem = deliveryLineGraph["SELF HOSTED"].find(
//             (d: { date: string; count: number }) => d.date === date,
//           )
//           dataPoint.selfHosted = selfHostedItem ? selfHostedItem.count : 0
//         }

//         if (deliveryLineGraph["bulk SMS"]) {
//           const bulkSmsItem = deliveryLineGraph["bulk SMS"].find(
//             (d: { date: string; count: number }) => d.date === date,
//           )
//           dataPoint.bulkSms = bulkSmsItem ? bulkSmsItem.count : 0
//         }

//         return dataPoint
//       })
//       .slice(-30) // Show last 30 data points for better visibility
//   }

//   const transformBarGraphData = () => {
//     if (!deliveryBarGraph) return [
//       { name: "SMS OTP", value: 36, color: "#a855f7" },
//       { name: "Self Hosted", value: 6290, color: "#10b981" },
//       { name: "Bulk SMS", value: 279, color: "#3b82f6" },
//     ];

//     const serviceColors: Record<string, string> = {
//       "SMS OTP": "#a855f7",
//       "bulk SMS": "#3b82f6",
//       "SELF HOSTED": "#10b981",
//     };

//     return Object.entries(deliveryBarGraph).map(([name, value]) => ({
//       name: name === "bulk SMS" ? "Bulk SMS" : name === "SELF HOSTED" ? "Self Hosted" : name,
//       value: value as number,
//       color: serviceColors[name] || "#6b7280",
//     }));
//   };

//   const mostUsedSender = getMostUsedSender()
//   const otherEngagedSIDs = getOtherEngagedSenders()
//   const lineChartData = transformLineGraphData()
//   const barChartData = transformBarGraphData()

//   // Top metrics
//   const metrics = [
//     {
//       title: "Total registered users",
//       value: formatNumber(topMetrics?.total),
//       icon: "/assets/images/registered-users.svg",
//       iconBg: "bg-yellow-100",
//       isLoading: isLoading && !topMetrics,
//     },
//     {
//       title: "Active users",
//       value: formatNumber(topMetrics?.active),
//       icon: "/assets/images/active-users.svg",
//       iconBg: "bg-green-100",
//       isLoading: isLoading && !topMetrics,
//       period: topMetrics?.activeUsersPeriod ? `(${topMetrics.activeUsersPeriod})` : "",
//     },
//     {
//       title: "Number of active reseller platforms",
//       value: formatNumber(topMetrics?.resellerCount),
//       icon: "/assets/images/active-resellers.svg",
//       iconBg: "bg-blue-100",
//       hasDropdown: true,
//       isLoading: isLoading && !topMetrics,
//     },
//     {
//       title: "Pending Sender ID Requests",
//       value: formatNumber(topMetrics?.senderId),
//       icon: "/assets/images/sender-id-users.svg",
//       iconBg: "bg-gray-100",
//       isLoading: isLoading && !topMetrics,
//     },
//   ]

//   // Services cards
//   const servicesData = serviceMetricsArr.length > 0
//     ? serviceMetricsArr.map((service) => {
//         const iconConfig = serviceIcons[service.name] || {
//           icon: "/assets/images/ussd-pull.svg",
//           iconBg: "bg-gray-100",
//         }

//         return {
//           name: service.name,
//           usage: `${service.value.toFixed(2)}%`,
//           icon: iconConfig.icon,
//           iconBg: iconConfig.iconBg,
//           isLoading: isLoading && !serviceUsageMetrics,
//         }
//       })
//     : defaultServices.map(service => ({
//         ...service,
//         isLoading: isLoading && !serviceUsageMetrics,
//       }))

//   return (
//     <main className="min-h-screen bg-background p-8">
//       <div className="max-w-6xl mx-auto space-y-8">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-8 bg-[#F8F1FF] rounded-sm">
//           <div className="flex items-center gap-2">
//             <h1 className="text-2xl font-semibold text-foreground p-2">Performance</h1>
//             <Info className="h-5 w-5 text-muted-foreground" />
//           </div>

//           <div className="flex items-center gap-1 rounded-lg p-1">
//             {periods.map((period) => (
//               <Button
//                 key={period.value}
//                 variant={selectedPeriod === period.value ? "default" : "ghost"}
//                 size="sm"
//                 onClick={() => setSelectedPeriod(period.value)}
//                 className={`px-4 py-2 text-sm font-medium transition-all ${
//                   selectedPeriod === period.value
//                     ? "bg-[#9069BD7D] text-white hover:bg-purple-600 shadow-sm"
//                     : "text-muted-foreground hover:text-foreground hover:bg-background/50"
//                 }`}
//               >
//                 {period.label}
//               </Button>
//             ))}
//           </div>
//         </div>

//         {/* Metrics */}
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           {metrics.map((metric, index) => (
//             <Card key={index} className="p-4">
//               <CardContent className="p-0">
//                 <div className="flex items-start justify-between mb-3">
//                   <div className={`p-2 rounded-md ${metric.iconBg}`}>
//                     <Image
//                       src={metric.icon}
//                       alt={metric.title}
//                       width={20}
//                       height={20}
//                       className="object-contain"
//                     />
//                   </div>
//                   {metric.hasDropdown && <ChevronDown className="h-4 w-4 text-muted-foreground" />}
//                 </div>
//                 <div className="space-y-1">
//                   <p className="text-sm text-muted-foreground leading-tight">{metric.title}</p>
//                   {metric.isLoading ? (
//                     <Skeleton className="h-8 w-20" />
//                   ) : (
//                     <>
//                       <p className="text-2xl font-semibold text-foreground">{metric.value}</p>
//                       {metric.period && (
//                         <p className="text-xs text-muted-foreground">{metric.period}</p>
//                       )}
//                     </>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>

//         {/* Services */}
//         <div className="space-y-4">
//           <h2 className="text-lg font-medium text-foreground">Services usage heatmap</h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//             {servicesData.map((service, index) => (
//               <Card key={index} className="p-4">
//                 <CardContent className="p-0">
//                   <div className="flex items-start justify-between mb-3">
//                     <div className={`p-2 rounded-md ${service.iconBg}`}>
//                       <Image
//                         src={service.icon}
//                         alt={service.name}
//                         width={20}
//                         height={20}
//                         className="object-contain"
//                       />
//                     </div>
//                   </div>
//                   <div className="space-y-1">
//                     <p className="text-sm text-muted-foreground">{service.name}</p>
//                     {service.isLoading ? (
//                       <Skeleton className="h-8 w-16" />
//                     ) : (
//                       <p className="text-2xl font-semibold text-foreground">{service.usage}</p>
//                     )}
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         </div>

//         {/* Promotional Banner */}
//         <div className="relative overflow-hidden rounded-lg p-8 text-white">
//           <img
//             src="/assets/images/cover.svg"
//             alt="Cover"
//             className="absolute inset-0 w-full h-full object-cover"
//           />
//           <div className="absolute inset-0 bg-gradient-to-r from-purple-600/90 to-transparent" />
//           <div className="relative z-10 max-w-lg">
//             <h3 className="text-2xl font-semibold mb-4">
//               Lorem ipsum dolor sit amet consectetur.
//             </h3>
//             <p className="text-purple-100 leading-relaxed">
//               Lorem ipsum dolor sit amet consectetur. Varius fermentum varius vestibulum vestibulum consequat amet amet.
//             </p>
//           </div>
//         </div>

//         {/* Analytics Dashboard Section */}
//         <div className="space-y-4">
//           <h2 className="text-lg font-medium text-foreground">Analytics Dashboard</h2>
          
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//             {/* Delivery Rate Card */}
//             <div className="lg:col-span-2">
//               <Card>
//                 <CardContent className="p-6">
//                   <div className="mb-4">
//                     <p className="text-sm text-gray-600 mb-1">Delivery rate</p>
//                     <p className="text-2xl font-bold text-gray-900">
//                       {isLoadingDelivery ? "Loading..." : totalDeliveryRate}
//                     </p>
//                   </div>

//                   <div className="h-64">
//                     {isLoadingDelivery ? (
//                       <div className="h-full flex items-center justify-center">
//                         <p>Loading chart...</p>
//                       </div>
//                     ) : (
//                       <ResponsiveContainer width="100%" height="100%">
//                         <LineChart
//                           data={lineChartData}
//                           margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
//                         >
//                           <XAxis
//                             dataKey="date"
//                             axisLine={false}
//                             tickLine={false}
//                             className="text-xs"
//                           />
//                           <YAxis
//                             axisLine={false}
//                             tickLine={false}
//                             className="text-xs"
//                           />
//                           <Line
//                             type="monotone"
//                             dataKey="smsOtp"
//                             stroke="#a855f7"
//                             strokeWidth={2}
//                             dot={false}
//                           />
//                           <Line
//                             type="monotone"
//                             dataKey="selfHosted"
//                             stroke="#10b981"
//                             strokeWidth={2}
//                             dot={false}
//                           />
//                           <Line
//                             type="monotone"
//                             dataKey="bulkSms"
//                             stroke="#3b82f6"
//                             strokeWidth={2}
//                             dot={false}
//                           />
//                         </LineChart>
//                       </ResponsiveContainer>
//                     )}
//                   </div>

//                   <div className="flex flex-wrap gap-4 mt-4">
//                     <div className="flex items-center gap-2">
//                       <div className="w-3 h-3 rounded-full bg-purple-500" />
//                       <span className="text-xs text-gray-600">SMS OTP</span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <div className="w-3 h-3 rounded-full bg-emerald-500" />
//                       <span className="text-xs text-gray-600">Self Hosted</span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <div className="w-3 h-3 rounded-full bg-blue-500" />
//                       <span className="text-xs text-gray-600">Bulk SMS</span>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             </div>

//             {/* Most Used Services Card */}
//             <div>
//               <Card>
//                 <CardHeader className="pb-3">
//                   <CardTitle className="text-sm font-medium text-blue-600 border border-blue-200 bg-blue-50 rounded p-2">
//                     Most Used Services
//                   </CardTitle>
//                 </CardHeader>
//                 <CardContent className="p-4 pt-0">
//                   <div className="h-32 mb-4">
//                     {isLoadingDelivery ? (
//                       <div className="h-full flex items-center justify-center">
//                         <p>Loading chart...</p>
//                       </div>
//                     ) : (
//                       <ResponsiveContainer width="100%" height="100%">
//                         <BarChart
//                           data={barChartData}
//                           margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
//                         >
//                           <Bar dataKey="value" radius={[2, 2, 0, 0]}>
//                             {barChartData.map((entry, index) => (
//                               <Cell key={`cell-${index}`} fill={entry.color} />
//                             ))}
//                           </Bar>
//                         </BarChart>
//                       </ResponsiveContainer>
//                     )}
//                   </div>

//                   <div className="space-y-2">
//                     {isLoadingDelivery ? (
//                       <p>Loading...</p>
//                     ) : (
//                       barChartData.map((service, index) => (
//                         <div
//                           key={index}
//                           className="flex items-center justify-between"
//                         >
//                           <div className="flex items-center gap-2">
//                             <div
//                               className="w-2 h-2 rounded-full"
//                               style={{ backgroundColor: service.color }}
//                             />
//                             <span className="text-xs text-gray-600">
//                               {service.name}
//                             </span>
//                           </div>
//                           <span className="text-xs font-medium text-gray-900">
//                             {service.value}
//                           </span>
//                         </div>
//                       ))
//                     )}
//                   </div>
//                 </CardContent>
//               </Card>
//             </div>
//           </div>
//         </div>

//         {/* Sender ID Insights Section */}
//         <div className="space-y-4">
//           <h2 className="text-lg font-medium text-foreground">Sender ID Analytics</h2>
          
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//             {/* Most Used Sender IDs */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg font-semibold">Most Used Sender IDs</CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-6">
//                   {/* Main Sender ID */}
//                   <div>
//                     <h3 className="text-2xl font-bold text-gray-900 mb-2">{mostUsedSender.name}</h3>
//                     <div className="flex items-center gap-2">
//                       <span className="text-lg font-semibold text-gray-700">{mostUsedSender.percentage}</span>
//                       <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
//                         <TrendingUp className="h-3 w-3 mr-1" />
//                         {mostUsedSender.total.toLocaleString()} messages
//                       </Badge>
//                     </div>
//                   </div>

//                   {/* Other Engaged SIDs */}
//                   <div>
//                     <h4 className="text-sm font-medium text-gray-600 mb-3">Other most engaged SID</h4>
//                     <div className="flex gap-2">
//                       {otherEngagedSIDs.map((sid, index) => (
//                         <Badge key={index} variant="outline" className="bg-gray-50" style={{ borderColor: sid.color }}>
//                           <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: sid.color }} />
//                           {sid.name}
//                         </Badge>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Total Approved SID */}
//             <Card>
//               <CardHeader>
//                 <CardTitle className="text-lg font-semibold flex items-center gap-2">
//                   <CheckCircle className="h-5 w-5 text-green-600" />
//                   Total Approved SID
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-4">
//                   <div className="text-4xl font-bold text-gray-900">
//                     {senderIdData?.totalApproved?.toLocaleString() || "0"}
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <span className="text-lg font-semibold text-gray-700">Active SIDs</span>
//                     <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
//                       <CheckCircle className="h-3 w-3 mr-1" />
//                       Approved
//                     </Badge>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>
//     </main>
//   )
// }

"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Info, ChevronDown, TrendingUp, CheckCircle, Download } from "lucide-react"
import { useDashboard } from "@/store/index"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "sonner"
import { useDashboardData } from "@/hooks/use-brivas-admin"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  BarChart,
  Bar,
  Cell,
} from "recharts"
import { createAnalyticsStore } from "@/store/analytics-store"

type TimePeriod = "7" | "30" | "60"

// Service icons mapping
const serviceIcons: Record<string, { icon: string; iconBg: string }> = {
  "SMS OTP": {
    icon: "/assets/images/sms-otp.svg",
    iconBg: "bg-purple-100",
  },
  "Flash Call": {
    icon: "/assets/images/flash-call.svg",
    iconBg: "bg-blue-100",
  },
  "Bulk SMS": {
    icon: "/assets/images/bulk-sms.svg",
    iconBg: "bg-gray-100",
  },
  "USSD Pull": {
    icon: "/assets/images/ussd-pull.svg",
    iconBg: "bg-green-100",
  },
  "Voice OTP": {
    icon: "/assets/images/voice-otp.svg",
    iconBg: "bg-orange-100",
  },
  "Email OTP": {
    icon: "/assets/images/email-otp.svg",
    iconBg: "bg-red-100",
  },
}

// Normalize API keys → display names
const serviceNameMap: Record<string, string> = {
  "sms-otp": "SMS OTP",
  "flash-call": "Flash Call",
  "bulk-sms": "Bulk SMS",
  "ussd-pull": "USSD Pull",
  "voice-otp": "Voice OTP",
  "email-otp": "Email OTP",
}

// Default services (fallback if API doesn't return data)
const defaultServices = [
  {
    name: "SMS OTP",
    usage: "0.00%",
    icon: "/assets/images/sms-otp.svg",
    iconBg: "bg-purple-100",
  },
  {
    name: "Flash Call",
    usage: "0.00%",
    icon: "/assets/images/flash-call.svg",
    iconBg: "bg-blue-100",
  },
  {
    name: "Bulk SMS",
    usage: "0.00%",
    icon: "/assets/images/bulk-sms.svg",
    iconBg: "bg-gray-100",
  },
  {
    name: "USSD Pull",
    usage: "0.00%",
    icon: "/assets/images/ussd-pull.svg",
    iconBg: "bg-green-100",
  },
]

export default function DashboardComponent() {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("7")

  const dashBoardData = useDashboardData()
  const { 
    topMetrics, 
    serviceUsageMetrics, 
    isLoading, 
    error, 
    fetchTopMetrics, 
    fetchServiceUsageMetrics,
    clearError,
    // Delivery analytics
    // totalDeliveryRate,
    // deliveryBarGraph,
    // isLoadingDelivery,
    // deliveryError
  } = useDashboard()

  // const {
  //   totalDeliveryRate,
 
  //   deliveryBarGraph,
  //   isLoadingDelivery,
  //   deliveryError,
  //     serviceUsageMetrics,
  //   isLoading: isLoadingServiceUsage,
  //   error: serviceUsageError,
  //   fetchServiceUsageMetrics,
  // } = createAnalyticsStore()



  // Sender ID analytics
  const { senderIdData, isLoadingSenderId, senderIdError, deliveryBarGraph,  totalDeliveryRate, isLoadingDelivery, deliveryLineGraph, getSenderIdMetrics, getServiceMetrics } = createAnalyticsStore()
 

  const periods: { value: TimePeriod; label: string }[] = [
    { value: "7", label: "7 Days" },
    { value: "30", label: "30 Days" },
    { value: "60", label: "60 Days" },
  ]

  const weeklyUsageData = [
  { day: "Sun", smsOtp: 20, flashCall: 15, bulkSms: 25, selfHosted: 30 },
  { day: "Mon", smsOtp: 35, flashCall: 28, bulkSms: 40, selfHosted: 45 },
  { day: "Tue", smsOtp: 45, flashCall: 35, bulkSms: 30, selfHosted: 50 },
  { day: "Wed", smsOtp: 30, flashCall: 40, bulkSms: 35, selfHosted: 40 },
  { day: "Thu", smsOtp: 25, flashCall: 45, bulkSms: 50, selfHosted: 35 },
  { day: "Fri", smsOtp: 40, flashCall: 30, bulkSms: 45, selfHosted: 55 },
  { day: "Sat", smsOtp: 20, flashCall: 25, bulkSms: 30, selfHosted: 25 },
]

  // Fetch data on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        await Promise.all([
          fetchTopMetrics(), 
          fetchServiceUsageMetrics(),
          getSenderIdMetrics(),
          getServiceMetrics()
        ])
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err)
        toast.error("Failed to load dashboard data")
      }
    }

    fetchDashboardData()
  }, [fetchTopMetrics, fetchServiceUsageMetrics, getSenderIdMetrics, getServiceMetrics])

  // Clear error when unmounting
  useEffect(() => {
    return () => clearError()
  }, [clearError])

  // Format numbers
  const formatNumber = (num: number | undefined): string => {
    if (num === undefined || num === null) return "—"
    return num.toLocaleString()
  }

  // Convert API object → array
  let serviceMetricsArr: { name: string; value: number }[] = []
  if (serviceUsageMetrics) {
    serviceMetricsArr = Object.entries(serviceUsageMetrics).map(([key, value]) => ({
      name: serviceNameMap[key] || key, // normalize for icon lookup
      value: Number(value),
    }))
  }

  // Sender ID functions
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

  // Helper functions for transforming delivery data
  // const transformLineGraphData = () => {
  //   if (!deliveryLineGraph) return [
  //     { date: "Mar 1", smsOtp: 5, bulkSms: 20, selfHosted: 200 },
  //     { date: "Mar 7", smsOtp: 10, bulkSms: 15, selfHosted: 300 },
  //     { date: "Mar 15", smsOtp: 20, bulkSms: 40, selfHosted: 450 },
  //     { date: "Apr 1", smsOtp: 8, bulkSms: 12, selfHosted: 50 },
  //     { date: "May 1", smsOtp: 3, bulkSms: 60, selfHosted: 100 },
  //   ];

  //   // Collect all unique dates
  //   const allDates = new Set<string>();
  //   Object.values(deliveryLineGraph).forEach((serviceData: any) => {
  //     serviceData.forEach((item: any) => allDates.add(item.date));
  //   });

  //   // Sort dates chronologically
  //   const sortedDates = Array.from(allDates).sort((a, b) => 
  //     new Date(a).getTime() - new Date(b).getTime()
  //   );

  //   // Transform data for chart
  //   return sortedDates.map((date) => {
  //     const dataPoint: any = {
  //       date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  //     };

  //     // Map each service's data for this date
  //     if (deliveryLineGraph["SMS OTP"]) {
  //       const smsOtpItem = deliveryLineGraph["SMS OTP"].find((d: any) => d.date === date);
  //       dataPoint.smsOtp = smsOtpItem ? smsOtpItem.count : 0;
  //     }

  //     if (deliveryLineGraph["SELF HOSTED"]) {
  //       const selfHostedItem = deliveryLineGraph["SELF HOSTED"].find((d: any) => d.date === date);
  //       dataPoint.selfHosted = selfHostedItem ? selfHostedItem.count : 0;
  //     }

  //     if (deliveryLineGraph["bulk SMS"]) {
  //       const bulkSmsItem = deliveryLineGraph["bulk SMS"].find((d: any) => d.date === date);
  //       dataPoint.bulkSms = bulkSmsItem ? bulkSmsItem.count : 0;
  //     }

  //     return dataPoint;
  //   }).slice(-30); // Show last 30 data points
  // };
  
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
    if (!deliveryBarGraph) return [
      { name: "SMS OTP", value: 36, color: "#a855f7" },
      { name: "Self Hosted", value: 6290, color: "#10b981" },
      { name: "Bulk SMS", value: 279, color: "#3b82f6" },
    ];

    const serviceColors: Record<string, string> = {
      "SMS OTP": "#a855f7",
      "bulk SMS": "#3b82f6",
      "SELF HOSTED": "#10b981",
    };

    return Object.entries(deliveryBarGraph).map(([name, value]) => ({
      name: name === "bulk SMS" ? "Bulk SMS" : name === "SELF HOSTED" ? "Self Hosted" : name,
      value: value as number,
      color: serviceColors[name] || "#6b7280",
    }));
  };

  const mostUsedSender = getMostUsedSender()
  const otherEngagedSIDs = getOtherEngagedSenders()
  const lineChartData = transformLineGraphData()
  const barChartData = transformBarGraphData()

  // Top metrics
  const metrics = [
    {
      title: "Total registered users",
      value: formatNumber(topMetrics?.total),
      icon: "/assets/images/registered-users.svg",
      iconBg: "bg-yellow-100",
      isLoading: isLoading && !topMetrics,
    },
    {
      title: "Active users",
      value: formatNumber(topMetrics?.active),
      icon: "/assets/images/active-users.svg",
      iconBg: "bg-green-100",
      isLoading: isLoading && !topMetrics,
      period: (topMetrics as any)?.activeUsersPeriod ? `(${(topMetrics as any).activeUsersPeriod})` : "",
    },
    {
      title: "Number of active reseller platforms",
      value: formatNumber(topMetrics?.resellerCount),
      icon: "/assets/images/active-resellers.svg",
      iconBg: "bg-blue-100",
      hasDropdown: true,
      isLoading: isLoading && !topMetrics,
    },
    {
      title: "Pending Sender ID Requests",
      value: formatNumber(topMetrics?.senderId),
      icon: "/assets/images/sender-id-users.svg",
      iconBg: "bg-gray-100",
      isLoading: isLoading && !topMetrics,
    },
  ]

  // Services cards
  const servicesData = serviceMetricsArr.length > 0
    ? serviceMetricsArr.map((service) => {
        const iconConfig = serviceIcons[service.name] || {
          icon: "/assets/images/ussd-pull.svg",
          iconBg: "bg-gray-100",
        }

        return {
          name: service.name,
          usage: `${service.value.toFixed(2)}%`,
          icon: iconConfig.icon,
          iconBg: iconConfig.iconBg,
          isLoading: isLoading && !serviceUsageMetrics,
        }
      })
    : defaultServices.map(service => ({
        ...service,
        isLoading: isLoading && !serviceUsageMetrics,
      }))

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 bg-[#F8F1FF] rounded-sm">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-foreground p-2">Performance</h1>
            <Info className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="flex items-center gap-1 rounded-lg p-1">
            {periods.map((period) => (
              <Button
                key={period.value}
                variant={selectedPeriod === period.value ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedPeriod(period.value)}
                className={`px-4 py-2 text-sm font-medium transition-all ${
                  selectedPeriod === period.value
                    ? "bg-[#9069BD7D] text-white hover:bg-purple-600 shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                }`}
              >
                {period.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, index) => (
            <Card key={index} className="p-4">
              <CardContent className="p-0">
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 rounded-md ${metric.iconBg}`}>
                    <Image
                      src={metric.icon}
                      alt={metric.title}
                      width={20}
                      height={20}
                      className="object-contain"
                    />
                  </div>
                  {metric.hasDropdown && <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground leading-tight">{metric.title}</p>
                  {metric.isLoading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <p className="text-2xl font-semibold text-foreground">{metric.value}</p>
                      {metric.period && (
                        <p className="text-xs text-muted-foreground">{metric.period}</p>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Services */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Services usage heatmap</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {servicesData.map((service, index) => (
              <Card key={index} className="p-4">
                <CardContent className="p-0">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-md ${service.iconBg}`}>
                      <Image
                        src={service.icon}
                        alt={service.name}
                        width={20}
                        height={20}
                        className="object-contain"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{service.name}</p>
                    {service.isLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <p className="text-2xl font-semibold text-foreground">{service.usage}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Promotional Banner */}
        <div className="relative overflow-hidden rounded-lg p-8 text-white">
          <img
            src="/assets/images/cover.svg"
            alt="Cover"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/90 to-transparent" />
          <div className="relative z-10 max-w-lg">
            <h3 className="text-2xl font-semibold mb-4">
              Lorem ipsum dolor sit amet consectetur.
            </h3>
            <p className="text-purple-100 leading-relaxed">
              Lorem ipsum dolor sit amet consectetur. Varius fermentum varius vestibulum vestibulum consequat amet amet.
            </p>
          </div>
        </div>

        {/* Analytics Dashboard Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Analytics Dashboard</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Delivery Rate Card */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-1">Delivery rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {isLoadingDelivery ? "Loading..." : totalDeliveryRate}
                    </p>
                  </div>

                  <div className="h-64">
                    {isLoadingDelivery ? (
                      <div className="h-full flex items-center justify-center">
                        <p>Loading chart...</p>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={lineChartData}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            className="text-xs"
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            className="text-xs"
                          />
                          <Line
                            type="monotone"
                            dataKey="smsOtp"
                            stroke="#a855f7"
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="selfHosted"
                            stroke="#10b981"
                            strokeWidth={2}
                            dot={false}
                          />
                          <Line
                            type="monotone"
                            dataKey="bulkSms"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={false}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>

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

            {/* Most Used Services Card */}
            <div>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-blue-600 border border-blue-200 bg-blue-50 rounded p-2">
                    Most Used Services
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="h-32 mb-4">
                    {isLoadingDelivery ? (
                      <div className="h-full flex items-center justify-center">
                        <p>Loading chart...</p>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={barChartData}
                          margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                        >
                          <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                            {barChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>

                  <div className="space-y-2">
                    {isLoadingDelivery ? (
                      <p>Loading...</p>
                    ) : (
                      barChartData.map((service, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: service.color }}
                            />
                            <span className="text-xs text-gray-600">
                              {service.name}
                            </span>
                          </div>
                          <span className="text-xs font-medium text-gray-900">
                            {service.value}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Sender ID Insights Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Sender ID Analytics</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
      </div>
    </main>
  )
}