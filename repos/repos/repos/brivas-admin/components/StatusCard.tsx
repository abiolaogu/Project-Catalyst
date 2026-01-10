// "use client"
// import { FileText } from 'lucide-react'
// import React from 'react'
// import {
//   Card,
//   CardAction,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card"
// import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

// import { Badge } from "@/components/ui/badge"
// import { useSenderIdManagement } from "@/hooks/use-brivas-admin"

// const StatusCard = () => {
//   const { senderIdMetrics, isLoading, error } = useSenderIdManagement()
//   const pending = senderIdMetrics?.pending ?? 0
//   const approved = senderIdMetrics?.approved ?? 0
//   const denied = senderIdMetrics?.denied ?? 0

//   return (
//     <>



 



          
//           <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 mb-16 @5xl/main:grid-cols-4">
//       <Card className="@container/card">
//         <CardHeader>

//           <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
//             {approved}
//           </CardTitle>
//           <CardAction>
      
//             <div className="w-3 h-3 text-green-500 rounded">
//                 <FileText />
//                 </div>
       
//           </CardAction>
//         </CardHeader>
//         <CardFooter className="flex-col items-start gap-1.5 text-sm">
//           <div className="line-clamp-1 flex gap-2 font-medium">
//             Approved Sender ID
//           </div>
          
//         </CardFooter>
//       </Card>
//       <Card className="@container/card">
//         <CardHeader>

//           <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
//             {pending}
//           </CardTitle>
//           <CardAction>
      
//             <div className="w-3 h-3 text-yellow-500 rounded">
//                 <FileText />
//                 </div>
       
//           </CardAction>
//         </CardHeader>
//         <CardFooter className="flex-col items-start gap-1.5 text-sm">
//           <div className="line-clamp-1 flex gap-2 font-medium">
//             Pending Sender ID
//           </div>
          
//         </CardFooter>
//       </Card>
//       <Card className="@container/card">
//         <CardHeader>

//           <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
//             {denied}
//           </CardTitle>
//           <CardAction>
      
//             <div className="w-3 h-3 text-red-500 rounded">
//                 <FileText />
//                 </div>
       
//           </CardAction>
//         </CardHeader>
//         <CardFooter className="flex-col items-start gap-1.5 text-sm">
//           <div className="line-clamp-1 flex gap-2 font-medium">
//             Denied Sender ID
//           </div>
          
//         </CardFooter>
//       </Card>
      
      
     
//     </div>
//     </>
//   )
// }

// export default StatusCard



"use client"
import { FileText } from 'lucide-react'
import React from 'react'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import { useSenderIdManagement } from "@/hooks/use-brivas-admin"

const StatusCard = () => {
  const { senderIdMetrics, isLoading, error } = useSenderIdManagement()
  const pending = senderIdMetrics?.pending ?? 0
  const approved = senderIdMetrics?.approved ?? 0
  const denied = senderIdMetrics?.denied ?? 0

  return (
    <div className="flex justify-center w-full px-4 mb-16">
      <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-3 max-w-6xl w-full">
        <Card className="@container/card flex flex-col h-full min-h-[180px]">
          <CardHeader className="flex-grow">
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {approved}
            </CardTitle>
            <CardAction>
              <div className="w-3 h-3 text-green-500 rounded">
                <FileText />
              </div>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm pt-0">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Approved Sender ID
            </div>
          </CardFooter>
        </Card>
        <Card className="@container/card flex flex-col h-full min-h-[180px]">
          <CardHeader className="flex-grow">
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {pending}
            </CardTitle>
            <CardAction>
              <div className="w-3 h-3 text-yellow-500 rounded">
                <FileText />
              </div>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm pt-0">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Pending Sender ID
            </div>
          </CardFooter>
        </Card>
        <Card className="@container/card flex flex-col h-full min-h-[180px]">
          <CardHeader className="flex-grow">
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {denied}
            </CardTitle>
            <CardAction>
              <div className="w-3 h-3 text-red-500 rounded">
                <FileText />
              </div>
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm pt-0">
            <div className="line-clamp-1 flex gap-2 font-medium">
              Denied Sender ID
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default StatusCard