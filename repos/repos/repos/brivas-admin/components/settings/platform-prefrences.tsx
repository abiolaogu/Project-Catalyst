"use client";

import { useState, useEffect } from "react";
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
import { settingsStore } from "@/store/settings-store"; // Adjust the import path as needed

export default function PlatformPreferences() {
  // Local state for branding preferences (no API endpoint yet)
  const [customDomainsEnabled, setCustomDomainsEnabled] = useState(true);

  // Get state and actions from the store
  const {
    preferences,
    isPreferencesLoading,
    isPreferencesError,
    fetchPreferences,
    updatePreference,
    getPreferenceBySlug,
  } = settingsStore();

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  // Helper function to handle preference toggle
  const handlePreferenceToggle = async (uid: string, currentValue: boolean) => {
    try {
      await updatePreference(uid, !currentValue);
    } catch (error) {
      console.error("Failed to update preference:", error);
      // Error is already handled in the store
    }
  };

  // Get specific preferences
  const otpPreference = getPreferenceBySlug("sms-otp");
  const bulkSmsPreference = getPreferenceBySlug("bulk-sms");
  const flashCallPreference = getPreferenceBySlug("flash-call");

  return (
    <div className="min-h-screen flex flex-col p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Preferences configuration
        </h2>
        <p className="text-gray-600">
          Ease of access, scalability, and full-feature control.
        </p>
      </div>

      {/* Error display */}
      {isPreferencesError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600 text-sm">{isPreferencesError}</p>
        </div>
      )}

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Preferences configuration */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Preferences configuration
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Toggles to enable/disable services globally
              </p>
            </div>
            <Card className="p-4">
              <div className="space-y-4">
                {/* OTP Switch */}
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="otp"
                    className="text-sm font-medium text-gray-700"
                  >
                    One Time Password (OTP)
                  </Label>
                  <Switch
                    id="otp"
                    checked={otpPreference?.isEnabled ?? false}
                    onCheckedChange={() =>
                      otpPreference &&
                      handlePreferenceToggle(otpPreference.uid, otpPreference.isEnabled)
                    }
                    disabled={isPreferencesLoading || !otpPreference}
                  />
                </div>

                {/* Bulk SMS Switch */}
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="bulk-sms"
                    className="text-sm font-medium text-gray-700"
                  >
                    Bulk SMS
                  </Label>
                  <Switch
                    id="bulk-sms"
                    checked={bulkSmsPreference?.isEnabled ?? false}
                    onCheckedChange={() =>
                      bulkSmsPreference &&
                      handlePreferenceToggle(bulkSmsPreference.uid, bulkSmsPreference.isEnabled)
                    }
                    disabled={isPreferencesLoading || !bulkSmsPreference}
                  />
                </div>

                {/* Flash Call Switch */}
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="flash-call"
                    className="text-sm font-medium text-gray-700"
                  >
                    Flash Call
                  </Label>
                  <Switch
                    id="flash-call"
                    checked={flashCallPreference?.isEnabled ?? false}
                    onCheckedChange={() =>
                      flashCallPreference &&
                      handlePreferenceToggle(flashCallPreference.uid, flashCallPreference.isEnabled)
                    }
                    disabled={isPreferencesLoading || !flashCallPreference}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Branding & Whitelabel */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Branding & Whitelabel
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Enable custom domains for resellers and set your default domain.
              </p>
            </div>

            <div className="space-y-4">
              <Card className="p-2">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="custom-domains"
                    className="text-sm font-medium text-gray-700"
                  >
                    Allow custom domains for resellers
                  </Label>
                  <Switch
                    id="custom-domains"
                    checked={customDomainsEnabled}
                    onCheckedChange={setCustomDomainsEnabled}
                  />
                </div>
              </Card>

              <div className="space-y-2">
                <Label
                  htmlFor="domain-settings"
                  className="text-sm font-medium text-gray-700"
                >
                  Domain Settings
                </Label>
                <Select defaultValue="default-brivaa">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default-brivaa">
                      Default Brivaa Subdomain Format
                    </SelectItem>
                    <SelectItem value="custom-subdomain">
                      Custom Subdomain Format
                    </SelectItem>
                    <SelectItem value="full-domain">
                      Full Domain Format
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}