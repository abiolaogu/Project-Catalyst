"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { IdTable } from "./idtable"
import { SenderIDDocuments } from "./sender-id-doc"
import { useSenderDetailsStore } from "@/store/userStore"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

interface CustomerSenderIDTableProps {
  customerId: string
}

export const CustomerSenderIDTable: React.FC<CustomerSenderIDTableProps> = ({ customerId }) => {
  const { fetchCustomerSenderIDs, fetchSenderIDDetails, customerSenderIDs, selectedSenderID, isLoading, error } =
    useSenderDetailsStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    // console.log("CustomerSenderIDTable mounted, customerId:", customerId)
    if (customerId) {
      // console.log("Fetching customer sender IDs...")
      fetchCustomerSenderIDs(customerId)
    }
  }, [customerId, fetchCustomerSenderIDs])

  // useEffect(() => {
  //   // console.log("customerSenderIDs updated:", customerSenderIDs)
  // }, [customerSenderIDs])

  const handleRowClick = async (senderId: string) => {
    // console.log("Row clicked, senderId:", senderId)
    if (customerId) {
      setSelectedId(senderId)
      await fetchSenderIDDetails(customerId, senderId)
      
    }
  }

  if (isLoading) {
    return <LoadingSkeleton />
  }

  if (error) {
    return <div>Error: {error}</div>
  }

  return (
    <div className="space-y-8">
      <IdTable data={customerSenderIDs} onRowClick={handleRowClick} />
      {selectedId && <SenderIDDocuments senderID={selectedId} />}
    </div>
  )
}



function LoadingSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
