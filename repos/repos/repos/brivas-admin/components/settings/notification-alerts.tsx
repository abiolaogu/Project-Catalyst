"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card } from "../ui/card";

export default function PlatformPreferences() {
  const [otpEnabled, setOtpEnabled] = useState(true);
  const [bulkSmsEnabled, setBulkSmsEnabled] = useState(false);
  const [flashCallEnabled, setFlashCallEnabled] = useState(true);
  const [customDomainsEnabled, setCustomDomainsEnabled] = useState(true);

  return (
    <div className="min-h-screen flex flex-col p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Notifications & Alerts</h2>
        <p className="text-gray-600">Manage alert preferences and configure notification settings for key events.</p>
      </div>

      <div className="flex-1 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
          {/* Preferences configuration */}
          <div className="space-y-5">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Email notification</h3>
                <p className="text-sm text-gray-600 mb-4">Toggles to enable/disable services globally</p>
              </div>
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="otp" className="text-sm font-medium text-gray-700">
                      Sender ID approvals
                    </Label>
                    <Switch id="otp" checked={otpEnabled} onCheckedChange={setOtpEnabled} />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="bulk-sms" className="text-sm font-medium text-gray-700">
                      Failed message alerts
                    </Label>
                    <Switch id="bulk-sms" checked={bulkSmsEnabled} onCheckedChange={setBulkSmsEnabled} />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="flash-call" className="text-sm font-medium text-gray-700">
                      Service usage limit
                    </Label>
                    <Switch id="flash-call" checked={flashCallEnabled} onCheckedChange={setFlashCallEnabled} />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
