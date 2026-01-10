import React from 'react'
import Image from "next/image";
import metric from "@/components/assests/metricchart.svg"

const PerformanceChart = () => {
  return (
    <div className=''>
        <Image src={metric} alt=''/>
      
    </div>
  )
}

export default PerformanceChart
