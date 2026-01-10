"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"

interface TopupComponentProps {
  userName?: string
  onCancel?: () => void
  onContinue?: (data: TopupData) => void
}

interface TopupData {
  units: number
  paymentMethod: string
  reason: string
  total: number
}

export default function TopupComponent({ userName = "Bridget Alex", onCancel, onContinue }: TopupComponentProps) {
  const [units, setUnits] = useState<string>("500")
  const [paymentMethod, setPaymentMethod] = useState<string>("internal-credit")
  const [reason, setReason] = useState<string>("")

  // Constants for calculation
  const AMOUNT_PER_UNIT = 2.5 // ₦2.500 per unit
  const VAT_RATE = 0 // 0% VAT as shown in the image
  const MIN_UNITS = 500

  // Calculate totals
  const unitsNumber = Number.parseInt(units) || 0
  const subtotal = unitsNumber * AMOUNT_PER_UNIT
  const vatAmount = subtotal * VAT_RATE
  const total = subtotal + vatAmount

  const handleContinue = () => {
    const topupData: TopupData = {
      units: unitsNumber,
      paymentMethod,
      reason,
      total,
    }

    if (onContinue) {
      onContinue(topupData)
    } else {
      console.log("Continue topup:", topupData)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else {
      console.log("Cancel topup")
    }
  }

  const isValidUnits = unitsNumber >= MIN_UNITS && unitsNumber > 0

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Top-Up SMS Units for {userName}</h1>

        <ul className="space-y-1 text-sm text-gray-600 mb-6">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Ensure a valid positive number is entered.</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Confirm BRIVAS wallet has sufficient funds if using that method.</span>
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Form */}
        <div className="space-y-6">
          {/* Units Input */}
          <div className="space-y-2">
            <Label htmlFor="units" className="text-sm font-medium text-gray-700">
              Enter Units
            </Label>
            <Input
              id="units"
              type="number"
              value={units}
              onChange={(e) => setUnits(e.target.value)}
              className="text-lg"
              min={MIN_UNITS}
            />
            <p className="text-xs text-gray-500">To initiate funding, a minimum of {MIN_UNITS} units is required.</p>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Select payment method</Label>

            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="border rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="internal-credit" id="internal-credit" />
                  <Label htmlFor="internal-credit" className="text-sm cursor-pointer">
                    Internal Credit (Free top-up)
                  </Label>
                </div>
              </div>

              <div className="border rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="manual-payment" id="manual-payment" />
                  <Label htmlFor="manual-payment" className="text-sm cursor-pointer">
                    Manual Payment (recorded externally)
                  </Label>
                </div>
              </div>

              <div className="border rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="brivas-wallet" id="brivas-wallet" />
                  <Label htmlFor="brivas-wallet" className="text-sm cursor-pointer">
                    Deduct from BRIVAS Wallet (admin's pool)
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Reason Textarea */}
          <div className="space-y-2">
            <Textarea
              placeholder="Reason for user credit e.g 'bonus', 'test credit', 'customer retention'"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>
        </div>

        {/* Right Column - Summary */}
        <div>
          <Card className="bg-purple-50 border-purple-200">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">User Top Summary</h2>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Amount per unit</span>
                  <span className="font-medium">₦{AMOUNT_PER_UNIT.toFixed(3)}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Units</span>
                  <span className="font-medium text-green-600">{unitsNumber}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    Value Added Tax
                    <span className="ml-1 text-xs bg-gray-200 rounded-full px-1">?</span>
                  </span>
                  <span className="font-medium">{vatAmount.toFixed(2)}</span>
                </div>

                <hr className="border-gray-300" />

                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900">Total</span>
                  <span className="font-bold text-lg">₦{total.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" onClick={handleCancel} className="flex-1 bg-transparent">
                  Cancel
                </Button>
                <Button
                  onClick={handleContinue}
                  disabled={!isValidUnits}
                  className="flex-1 bg-purple-600 hover:bg-purple-700"
                >
                  Continue Topup
                </Button>
              </div>

              <p className="text-xs text-gray-500 mt-3 text-center">
                Make sure to enter the correct information. Tax will be calculated based on it.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
