import React from 'react'
import Card from '../Card'
import user from "@/components/assests/user-check.svg"
import transact from "@/components/assests/transaction.svg"
import regimg from "@/components/assests/check.svg"
import Devtext from '../Devtext'
import CardContainer from "../CardContainer"
import Support from './Support'

type Props = {}

const Overview = (props: Props) => {
  return (
    <div className="w-full px-4 md:px-8">
      {/* Header Section */}
      <div className='text-[18px] md:text-[24px] lg:text-[28px] text-[#000000] mt-4 md:mt-8 lg:mt-10 mb-6'>
        <p className="font-medium">Discover the possibilities with Voice-OTP</p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <Card
          title="Two-Factor Authentication (2FA)"
          description="Adds an extra layer of security by requiring users to enter a unique code sent via SMS along with their password."
          imageUrl={user}
        />
        <Card
          title="Transaction Verification"
          description="Authenticate transactions, such as online payments or money transfers, by sending an OTP to confirm the user's identity."
          imageUrl={transact}
        />
        <Card
          title="Account Registration"
          description="Verify new user accounts by sending an OTP during the registration process to validate the provided phone number."
          imageUrl={regimg}
        />
      </div>

      {/* Additional Components */}
      <div className="mt-8 md:mt-12">
        <Devtext />
      </div>
      
      <div className="mt-6 md:mt-10">
        <CardContainer />
      </div>
      
      <div className="mt-6 md:mt-10 mb-8">
        <Support />
      </div>
    </div>
  )
}

export default Overview