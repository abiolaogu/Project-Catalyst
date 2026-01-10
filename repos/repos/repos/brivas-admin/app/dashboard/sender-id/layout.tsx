import StatusCard from '@/components/StatusCard';
import React from 'react'

const layout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <div  className="min-h-screen bg-gray-50 p-6">
        <StatusCard />
        {children}
        
        </div>
  )
}

export default layout