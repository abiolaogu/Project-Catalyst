"use client"

import { Card, CardContent } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts"

const barData = [
  { name: "SMS OTP", value: 85, displayValue: "00", color: "#8B5CF6" },
  { name: "Bulk SMS", value: 45, displayValue: "00", color: "#3B82F6" },
  { name: "Flash Call", value: 65, displayValue: "00", color: "#F97316" },
  { name: "Self Hosted", value: 80, displayValue: "00", color: "#10B981" },
]

export function BarChartCard() {
  return (
    <Card className="w-full bg-white h-[500px]">
      <CardContent className="p-6 h-full flex flex-col">
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Most Used Services</h3>

        <div className="h-64 mb-6 bg-gray-50 p-4 rounded">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                tickFormatter={() => "00"}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#6B7280" }}
                domain={[0, 100]}
                tickFormatter={() => "00"}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart Legend */}
        <div className="space-y-3 flex-1">
          {barData.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-gray-700">{item.name}</span>
              </div>
              <span className="text-sm font-medium text-gray-900">{item.displayValue}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// "use client"

// import { useEffect } from "react"
// import { Card, CardContent } from "@/components/ui/card"
// import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts"
// import { useDashboardData } from "@/hooks/use-brivas-admin" // adjust path to your Zustand store

// export function BarChartCard() {
//   const { dashboard } = useDashboardData()
//   const { serviceUsageMetrics: deliveryAnalytics, fetchDeliveryAnalytics, isLoading, error } = dashboard

//   // fetch data when component mounts
//   useEffect(() => {
//     fetchDeliveryAnalytics()
//   }, [fetchDeliveryAnalytics])

//   // map backend data → chart format
//   const chartData = deliveryAnalytics
//     ? Object.entries(deliveryAnalytics.barGraph).map(([name, value]) => ({
//         name,
//         value,
//         displayValue: value.toString(),
//         color:
//           name === "SMS OTP"
//             ? "#8B5CF6"
//             : name === "Bulk SMS"
//             ? "#3B82F6"
//             : name === "Flash Call"
//             ? "#F97316"
//             : "#10B981",
//       }))
//     : []

//   return (
//     <Card className="w-full bg-white h-[500px]">
//       <CardContent className="p-6 h-full flex flex-col">
//         <h3 className="text-xl font-semibold text-gray-900 mb-6">Most Used Services</h3>

//         {/* Loading / Error States */}
//         {isLoading && <p className="text-gray-500">Loading delivery analytics...</p>}
//         {error && <p className="text-red-500">Error: {error}</p>}

//         {/* Chart */}
//         {!isLoading && !error && chartData.length > 0 && (
//           <>
//             <div className="h-64 mb-6 bg-gray-50 p-4 rounded">
//               <ResponsiveContainer width="100%" height="100%">
//                 <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
//                   <XAxis
//                     dataKey="name"
//                     axisLine={false}
//                     tickLine={false}
//                     tick={{ fontSize: 12, fill: "#6B7280" }}
//                   />
//                   <YAxis
//                     axisLine={false}
//                     tickLine={false}
//                     tick={{ fontSize: 12, fill: "#6B7280" }}
//                   />
//                   <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
//                     {chartData.map((entry, index) => (
//                       <Cell key={`cell-${index}`} fill={entry.color} />
//                     ))}
//                   </Bar>
//                 </BarChart>
//               </ResponsiveContainer>
//             </div>

//             {/* Legend */}
//             <div className="space-y-3 flex-1">
//               {chartData.map((item, index) => (
//                 <div key={index} className="flex items-center justify-between">
//                   <div className="flex items-center gap-3">
//                     <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }} />
//                     <span className="text-sm text-gray-700">{item.name}</span>
//                   </div>
//                   <span className="text-sm font-medium text-gray-900">{item.displayValue}%</span>
//                 </div>
//               ))}
//             </div>
//           </>
//         )}
//       </CardContent>
//     </Card>
//   )
// }




