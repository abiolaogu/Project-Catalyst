import React from 'react'
import Card from './Account'
import ManagePassword from './ManagePassword'
import ServicesPage from './Service'

type Props = {}

const Account = (props: Props) => {
  return (
    <div className='p-4 md:p-6 lg:p-8'>
      <Card/>
      <div className="w-full flex flex-col md:flex-row gap-6 md:gap-8 lg:gap-10 mt-6">
        <div className="w-full md:w-1/2 lg:w-[45%]">
          <ServicesPage />
        </div>
        <div className="w-full md:w-1/2 lg:w-[55%]">
          <ManagePassword/>
        </div>
      </div>
    </div>
  )
}

export default Account