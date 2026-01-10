import React from 'react';
import Card from '../Card';
import user from "@/components/assests/user-check.svg";
import transact from "@/components/assests/transaction.svg";
import regimg from "@/components/assests/check.svg";
import Devtext from '../Devtext';
import CardContainer from "@/components/verification/flashcall/CardContainer";
import Support from './Support';
import Flashcards from './FlashCards';

type Props = {}

const Overview = (props: Props) => {
  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      {/* Title with responsive sizing and margin */}
      <div className='text-2xl sm:text-3xl md:text-[28px] text-[#000000] mb-6 sm:mb-8 md:mb-10'>
        <p className="text-center sm:text-left">Send mobile OTPs via flash call for seamless verification</p>
      </div>

      {/* Components with responsive spacing */}
      <div className="space-y-8 sm:space-y-10">
        <Flashcards />
        <Support />
        <Devtext />
        <CardContainer />
      </div>
    </div>
  )
}

export default Overview;