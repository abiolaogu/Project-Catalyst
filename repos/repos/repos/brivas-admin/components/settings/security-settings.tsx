"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

export function SecuritySettings() {
  const [minLength, setMinLength] = useState("5")
  const [sessionTimeout, setSessionTimeout] = useState("10")
  const [requirements, setRequirements] = useState({
    uppercase: true,
    lowercase: false,
    number: true,
    specialCharacters: true,
  })

  const handleRequirementChange = (key: keyof typeof requirements) => {
    setRequirements((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleSaveChanges = () => {
    console.log("Saving changes:", { minLength, sessionTimeout, requirements })
  }

  return (
    <div className="p-6 space-y-8 max-w-4xl">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">Security Settings</h1>
        <p className="text-muted-foreground text-sm">
          Configure authentication, access controls, and other security preferences to protect your account.
        </p>
      </div>

      {/* Password Policy Section */}
      <div className="bg-gray-50 p-6 rounded-lg space-y-6">
        <div className="space-y-1">
          <h2 className="text-lg font-medium text-foreground">Password Policy</h2>
          <p className="text-sm text-muted-foreground">Customize password input method</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left side - Min Length */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="min-length" className="text-sm font-medium">
                Min length
              </Label>
              <Select value={minLength} onValueChange={setMinLength}>
                <SelectTrigger className="w-full max-w-xs bg-white">
                  <SelectValue placeholder="Select minimum length" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4">4 characters</SelectItem>
                  <SelectItem value="5">5 characters</SelectItem>
                  <SelectItem value="6">6 characters</SelectItem>
                  <SelectItem value="8">8 characters</SelectItem>
                  <SelectItem value="10">10 characters</SelectItem>
                  <SelectItem value="12">12 characters</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Character Requirements */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Character requirements</Label>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="uppercase" className="text-sm text-muted-foreground">
                    Uppercase
                  </Label>
                  <Switch
                    id="uppercase"
                    checked={requirements.uppercase}
                    onCheckedChange={() => handleRequirementChange("uppercase")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="lowercase" className="text-sm text-muted-foreground">
                    Lowercase
                  </Label>
                  <Switch
                    id="lowercase"
                    checked={requirements.lowercase}
                    onCheckedChange={() => handleRequirementChange("lowercase")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="number" className="text-sm text-muted-foreground">
                    Number
                  </Label>
                  <Switch
                    id="number"
                    checked={requirements.number}
                    onCheckedChange={() => handleRequirementChange("number")}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="special-characters" className="text-sm text-muted-foreground">
                    Special characters
                  </Label>
                  <Switch
                    id="special-characters"
                    checked={requirements.specialCharacters}
                    onCheckedChange={() => handleRequirementChange("specialCharacters")}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Session Timeout */}
          <div className="space-y-2">
            <Label htmlFor="session-timeout" className="text-sm font-medium">
              Session Timeout Limit
            </Label>
            <Select value={sessionTimeout} onValueChange={setSessionTimeout}>
              <SelectTrigger className="w-full max-w-xs bg-white">
                <SelectValue placeholder="Select timeout duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 minutes</SelectItem>
                <SelectItem value="10">10 minutes</SelectItem>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveChanges} className="bg-purple-900 hover:bg-purple-950 text-white px-6">
          Save changes
        </Button>
      </div>
    </div>
  )
}
