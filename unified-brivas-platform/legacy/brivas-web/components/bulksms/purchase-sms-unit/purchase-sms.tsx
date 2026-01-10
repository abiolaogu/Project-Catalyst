import React from "react";
import Topupimage from "@/components/assests/Topup-balance-img.svg";
import Buyfrombankimage from "@/components/assests/buybank.svg";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { DataTableDemo } from "./taable";

type Props = {};

const PurchaseSMS = (props: Props) => {
  return (
    <div className="flex items-center justify-between mb-12 py-16 px-7">
      <div className="bg-white rounded-lg shadow-sm flex flex-col gap-8 p-7 w-[431px]">
        <div className="flex justify-between items-center">
          <Image src={Topupimage} alt="top up" className="hover:opacity-75" />
          <div>
            <h2>Or</h2>
          </div>
          <Image
            src={Buyfrombankimage}
            alt="buy from bank"
            className="hover:opacity-75"
          />
        </div>
        <div className="flex flex-col gap-2 items-center justify-center">
          <div>
            <h1 className="text-sm text-gray-500">Enter unit</h1>
          </div>
          <div>
            <input className="bg-gray-100 p-2 border-2 border-green-800 hover:bg-gray-200 rounded-md shadow-sm" />
          </div>
          <div>
            <h1 className="text-xs mt-8 text-gray-500">
              To initiate funding, a minimum of 500 units is required.
            </h1>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm flex flex-col gap-8 p-7 w-[431px] h-[439px]">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-semibold">Purchase Summary</h1>
        </div>
        <div className="flex flex-col gap-2 items-center justify-between">
          <div className="flex flex-col gap-5 border-b-2 pb-4 border-gray-400">
            <div className="flex  items-center justify-around gap-40">
              <div>Amount per unit</div>
              <div>2500</div>
            </div>
            <div className="flex justify-between">
              <div>Unit</div>
              <div>2500</div>
            </div>
          </div>
          <div className="flex flex-col gap-5 mt-2">
            <div className="flex  items-center justify-around gap-40">
              <div>Value Added Tax</div>
              <div>0.00</div>
            </div>
            <div className="flex justify-between">
              <div>Total</div>
              <div className="text-2xl font-medium text-green-700">75,000</div>
            </div>
          </div>

          <div>
            <Button className="w-[348px] h-[51px] bg-purple-950 rounded-xl">
              Continued
            </Button>
          </div>
          <div>
            <h1 className="text-xs mt-8 text-gray-500">
              Make sure to enter the correct information. Tax will be calculated
              based on it.
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PurchaseSMS;
