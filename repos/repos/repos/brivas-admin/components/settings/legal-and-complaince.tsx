"use client";

import { useEffect, useState, useCallback } from "react";
import { settingsStore } from "@/store/settings-store";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function LegalCompliance() {
  // selectors to avoid subscribing to whole store snapshot
  const legalInfo = settingsStore((s) => s.legalInfo);
  const isLegalLoading = settingsStore((s) => s.isLegalLoading);
  const isLegalError = settingsStore((s) => s.isLegalError);
  const fetchLegalInfo = settingsStore((s) => s.fetchLegalInfo);
  const updateLegalInfo = settingsStore((s) => s.updateLegalInfo);

  const [localLegalInfo, setLocalLegalInfo] = useState({
    term_of_service: "",
    privacy_policy: "",
    compliance: "",
    ndprEnabled: false,
  });

  // Fetch on mount
  useEffect(() => {
    fetchLegalInfo().catch((err) => {
      console.error("fetchLegalInfo failed:", err);
    });
  }, [fetchLegalInfo]);

  // Sync store -> local form when store changes (so saved text shows up)
  useEffect(() => {
    setLocalLegalInfo({
      term_of_service: legalInfo.term_of_service ?? "",
      privacy_policy: legalInfo.privacy_policy ?? "",
      compliance: legalInfo.compliance ?? "",
      ndprEnabled: (legalInfo.compliance ?? "").toLowerCase().includes("ndpr"),
    });
  }, [legalInfo]);

  const handleSaveChanges = useCallback(async () => {
    const dataToSend = {
      term_of_service: localLegalInfo.term_of_service,
      privacy_policy: localLegalInfo.privacy_policy,
      compliance: localLegalInfo.ndprEnabled ? "NDPR Compliant" : localLegalInfo.compliance,
    };

    try {
      await updateLegalInfo(dataToSend);
      // optional: ensure local state matches what was saved (useful if backend modifies data)
      setLocalLegalInfo((prev) => ({
        ...prev,
        ...dataToSend,
      }));
    } catch (err) {
      // error is stored in the store; optionally show toast here
      console.error("Failed to save legal info:", err);
    }
  }, [localLegalInfo, updateLegalInfo]);

  if (isLegalLoading) {
    return <div className="p-6 text-center text-gray-500">Loading legal information...</div>;
  }

  if (isLegalError) {
    return (
      <div className="p-6 text-center text-red-500">
        Error: {isLegalError}. Please try again later.
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Legal and Compliance</h2>
        <p className="text-gray-600">
          Manage policies, terms, and data practices to stay compliant and transparent.
        </p>
      </div>

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="text-base font-medium text-gray-900">Terms of service</h3>
            <div className="text-sm text-gray-600 leading-relaxed border-2 p-3 rounded-xl">
              <Textarea
                value={localLegalInfo.term_of_service}
                onChange={(e) =>
                  setLocalLegalInfo((prev) => ({ ...prev, term_of_service: (e.target as HTMLTextAreaElement).value }))
                }
                className="w-full h-40 resize-none border-none focus:ring-0"
              />
            </div>
            <Button variant="outline" className="mt-4 bg-transparent">Edit terms</Button>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-medium text-gray-900">Privacy policy</h3>
            <div className="text-sm text-gray-600 leading-relaxed border-2 p-3 rounded-xl">
              <Textarea
                value={localLegalInfo.privacy_policy}
                onChange={(e) =>
                  setLocalLegalInfo((prev) => ({ ...prev, privacy_policy: (e.target as HTMLTextAreaElement).value }))
                }
                className="w-full h-40 resize-none border-none focus:ring-0"
              />
            </div>
            <Button variant="outline" className="mt-4 bg-transparent">Edit policy</Button>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-medium text-gray-900">Custom Compliance Warnings</h3>
            <div className="text-sm text-gray-600 leading-relaxed mb-4 border-2 p-3 rounded-xl">
              <Textarea
                value={localLegalInfo.compliance}
                onChange={(e) =>
                  setLocalLegalInfo((prev) => ({ ...prev, compliance: (e.target as HTMLTextAreaElement).value }))
                }
                className="w-full h-40 resize-none border-none focus:ring-0"
              />
            </div>
            <Button variant="outline">Edit warnings</Button>
          </div>

          <div className="flex items-center justify-between max-w-md mb-4">
            <Label htmlFor="ndpr-compliance" className="text-sm font-medium text-gray-700">
              NDPR Compliance Requirements
            </Label>
            <Switch
              id="ndpr-compliance"
              checked={localLegalInfo.ndprEnabled}
              onCheckedChange={(checked: boolean) =>
                setLocalLegalInfo((prev) => ({ ...prev, ndprEnabled: checked }))
              }
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            className="bg-purple-900 hover:bg-purple-950 text-white"
            onClick={handleSaveChanges}
            disabled={isLegalLoading}
          >
            {isLegalLoading ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
