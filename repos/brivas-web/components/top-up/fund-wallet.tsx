"use client";

import { Wallet } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import paystackimage from "@/components/assests/paystack.svg";
import { useBalanceStore } from "@/store/userStore";
import { usePaymentStore } from "@/store/userStore";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function FundWallet() {
  const [amount, setAmount] = useState("")
  const { userBalance, fetchBalance } = useBalanceStore();
  const {isLoading, err, initiateTopUp} = usePaymentStore();

  const [error, setError] = useState<string | null>(null);
  const router = useRouter();


  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchBalance();
        setError(null);
      } catch (err) {
        setError((err as Error).message);
      }
    };
    fetchData();
  }, [fetchBalance]);

  const handleTopUp = async () => {

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount")
      return
    }

    try {
      setError(null)
      const paymentUrl = await initiateTopUp(Number(amount))
      if (paymentUrl) {
        // Redirect to the payment URL
        window.location.href = paymentUrl
      } else {
        setError("Failed to generate payment URL")
      }
    } catch (error) {
      console.error("Failed to initiate top-up:", error)
      setError("Failed to initiate payment. Please try again.")
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12">
      <div className="grid gap-6 sm:gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
        {/* Left Column */}
        <div className="space-y-4 sm:space-y-6">
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm">
              View your available balance for transactions and service usage.
            </p>
          </div>

          <Card className="overflow-hidden w-full max-w-[390px] h-auto shadow-md rounded-2xl">
            <CardContent className="p-4 sm:p-6">
              <h2 className="mb-4 text-lg sm:text-xl font-medium text-center">Wallet balance</h2>
              <div className="flex items-center gap-4 sm:gap-6 border w-full h-[100px] sm:h-[123px] rounded-xl">
                <Wallet className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500 ml-3 sm:ml-5" />
                <span className="text-xl sm:text-2xl font-medium">₦{userBalance ?? 0}.00</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="rounded-xl bg-white p-4 sm:p-6 md:p-8 shadow-sm">
          <div className="space-y-4 sm:space-y-6">
            <h2 className="text-xl sm:text-2xl font-medium md:text-3xl">Fund wallet</h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="amount" className="text-sm text-muted-foreground">
                  Enter amount
                </label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="text-base sm:text-lg"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Add funds to your wallet for seamless transactions and service payments.
              </p>
            </div>

            <Button
              className="w-full bg-emerald-600 py-4 sm:py-6 text-base sm:text-lg hover:bg-emerald-700"
              onClick={handleTopUp}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Continue"}
            </Button>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <div className="pt-4 text-center">
              <Image
                src={paystackimage || "/placeholder.svg"}
                alt="Paystack"
                width={100}
                height={25}
                className="mx-auto sm:w-[120px] sm:h-[30px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
