// import  DataTable  from '@/components/user-management/data-table'
// import { SectionCards } from '@/components/section-cards'
// import data from "@/app/dashboard/data.json"
// import React from 'react'
// import { Card, CardContent } from "@/components/ui/card"
// import { Info, ChevronDown } from "lucide-react" // keep Info, or swap too if you have an image
// import Image from "next/image"


// const metrics = [
//   {
//     title: "Total registered users",
//     value: "10000",
//     icon: "/assets/images/registered-users.svg", // 👈 image path
//     iconBg: "bg-yellow-100",
//   },
//   {
//     title: "Active users",
//     value: "50",
//     icon: "/assets/images/active-users.svg",
//     iconBg: "bg-green-100",
//   },
//   {
//     title: "Number of active reseller platforms",
//     value: "—",
//     icon: "/assets/images/active-resellers.svg",
//     iconBg: "bg-blue-100",
//     hasDropdown: true,
//   },
//   {
//     title: "Pending Sender ID Requests",
//     value: "—",
//     icon: "/assets/images/sender-id-users.svg",
//     iconBg: "bg-gray-100",
//   },
// ]

// type Props = {}

// const page = (props: Props) => {
//   return (
//     <>
//     {/* <SectionCards /> */}
//         {/* Metrics */}
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//               {metrics.map((metric, index) => (
//                 <Card key={index} className="p-4">
//                   <CardContent className="p-0">
//                     <div className="flex items-start justify-between mb-3">
//                       <div className={`p-2 rounded-md ${metric.iconBg}`}>
//                         <Image
//                           src={metric.icon}
//                           alt={metric.title}
//                           width={20}
//                           height={20}
//                           className="object-contain"
//                         />
//                       </div>
//                       {metric.hasDropdown && <ChevronDown className="h-4 w-4 text-muted-foreground" />}
//                     </div>
//                     <div className="space-y-1">
//                       <p className="text-sm text-muted-foreground leading-tight">{metric.title}</p>
//                       <p className="text-2xl font-semibold text-foreground">{metric.value}</p>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))}
//             </div>
//      <DataTable />
//     </>
//   )
// }

// export default page


// "use client"

// import { useEffect } from "react"
// import { Card, CardContent } from "@/components/ui/card"
// import { ChevronDown } from "lucide-react"
// import Image from "next/image"
// import { Skeleton } from "@/components/ui/skeleton"
// import { useDashboard } from "@/store"  // 👈 Zustand store
// import { toast } from "sonner"
// import DataTable from "@/components/user-management/data-table"

// // Metric icons mapping
// const metricIcons: Record<string, { icon: string; iconBg: string }> = {
//   "Total registered users": {
//     icon: "/assets/images/registered-users.svg",
//     iconBg: "bg-yellow-100",
//   },
//   "Active users": {
//     icon: "/assets/images/active-users.svg",
//     iconBg: "bg-green-100",
//   },
//   "Number of active reseller platforms": {
//     icon: "/assets/images/active-resellers.svg",
//     iconBg: "bg-blue-100",
//   },
//   "Pending Sender ID Requests": {
//     icon: "/assets/images/sender-id-users.svg",
//     iconBg: "bg-gray-100",
//   },
// }

// // Format numbers with commas
// const formatNumber = (num: number | undefined): string => {
//   if (num === undefined || num === null) return "—"
//   return num.toLocaleString()
// }

// export default function Page() {
//   const {
//     topMetrics,
//     isLoading,
//     error,
//     fetchTopMetrics,
//     clearError,
//   } = useDashboard()

//   useEffect(() => {
//     const load = async () => {
//       try {
//         await fetchTopMetrics()
//       } catch (err) {
//         console.error("Failed to fetch top metrics:", err)
//         toast.error("Failed to load top metrics")
//       }
//     }
//     load()

//     return () => clearError()
//   }, [fetchTopMetrics, clearError])

//   // Build metrics array dynamically from API data
//   const metrics = [
//     {
//       title: "Total registered users",
//       value: formatNumber(topMetrics?.total),
//     },
//     {
//       title: "Active users",
//       value: formatNumber(topMetrics?.active),
//       period: topMetrics?.activeUsersPeriod
//         ? `(${topMetrics.activeUsersPeriod})`
//         : "",
//     },
//     {
//       title: "Number of active reseller platforms",
//       value: formatNumber(topMetrics?.resellerCount),
//       hasDropdown: true,
//     },
//     {
//       title: "Pending Sender ID Requests",
//       value: formatNumber(topMetrics?.senderId),
//     },
//   ]

//   return (
//     <>
//       {/* Metrics */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//         {metrics.map((metric, index) => {
//           const { icon, iconBg } = metricIcons[metric.title] || {
//             icon: "/assets/images/default.svg",
//             iconBg: "bg-gray-100",
//           }

//           return (
//             <Card key={index} className="p-4">
//               <CardContent className="p-0">
//                 <div className="flex items-start justify-between mb-3">
//                   <div className={`p-2 rounded-md ${iconBg}`}>
//                     <Image
//                       src={icon}
//                       alt={metric.title}
//                       width={20}
//                       height={20}
//                       className="object-contain"
//                     />
//                   </div>
//                   {metric.hasDropdown && (
//                     <ChevronDown className="h-4 w-4 text-muted-foreground" />
//                   )}
//                 </div>
//                 <div className="space-y-1">
//                   <p className="text-sm text-muted-foreground leading-tight">
//                     {metric.title}
//                   </p>
//                   {isLoading ? (
//                     <Skeleton className="h-8 w-20" />
//                   ) : (
//                     <>
//                       <p className="text-2xl font-semibold text-foreground">
//                         {metric.value}
//                       </p>
//                       {metric.period && (
//                         <p className="text-xs text-muted-foreground">
//                           {metric.period}
//                         </p>
//                       )}
//                     </>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           )
//         })}
//       </div>

//       <DataTable />
//     </>
//   )
// }

"use client"

import { useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronDown } from "lucide-react"
import Image from "next/image"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboard } from "@/store"  // 👈 Zustand store
import { toast } from "sonner"
import DataTable from "@/components/user-management/data-table"

// Metric icons mapping
const metricIcons: Record<string, { icon: string; iconBg: string }> = {
  "Total registered users": {
    icon: "/assets/images/registered-users.svg",
    iconBg: "bg-yellow-100",
  },
  "Active users": {
    icon: "/assets/images/active-users.svg",
    iconBg: "bg-green-100",
  },
  "Number of active reseller platforms": {
    icon: "/assets/images/active-resellers.svg",
    iconBg: "bg-blue-100",
  },
  "Pending Sender ID Requests": {
    icon: "/assets/images/sender-id-users.svg",
    iconBg: "bg-gray-100",
  },
}

// Format numbers with commas
const formatNumber = (num: number | undefined): string => {
  if (num === undefined || num === null) return "—"
  return num.toLocaleString()
}

export default function Page() {
  const {
    topMetrics,
    isLoading,
    error,
    fetchTopMetrics,
    clearError,
  } = useDashboard()

  useEffect(() => {
    const load = async () => {
      try {
        await fetchTopMetrics()
      } catch (err) {
        console.error("Failed to fetch top metrics:", err)
        toast.error("Failed to load top metrics")
      }
    }
    load()

    return () => clearError()
  }, [fetchTopMetrics, clearError])

  // Build metrics array dynamically from API data
  const metrics = [
    {
      title: "Total registered users",
      value: formatNumber(topMetrics?.total),
    },
    {
      title: "Active users",
      value: formatNumber(topMetrics?.active),
      period: (topMetrics as any)?.activeUsersPeriod
        ? `(${(topMetrics as any).activeUsersPeriod})`
        : "",
    },
    {
      title: "Number of active reseller platforms",
      value: formatNumber(topMetrics?.resellerCount),
      hasDropdown: true,
    },
    {
      title: "Pending Sender ID Requests",
      value: formatNumber(topMetrics?.senderId),
    },
  ]

  return (
    <>
      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => {
          const { icon, iconBg } = metricIcons[metric.title] || {
            icon: "/assets/images/default.svg",
            iconBg: "bg-gray-100",
          }

          return (
            <Card key={index} className="p-4">
              <CardContent className="p-0">
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 rounded-md ${iconBg}`}>
                    <Image
                      src={icon}
                      alt={metric.title}
                      width={20}
                      height={20}
                      className="object-contain"
                    />
                  </div>
                  {metric.hasDropdown && (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground leading-tight">
                    {metric.title}
                  </p>
                  {isLoading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <p className="text-2xl font-semibold text-foreground">
                        {metric.value}
                      </p>
                      {metric.period && (
                        <p className="text-xs text-muted-foreground">
                          {metric.period}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <DataTable />
    </>
  )
}