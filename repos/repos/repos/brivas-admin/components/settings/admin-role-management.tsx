"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "../ui/card";

export default function AdminRoleManagement() {
  return (
    <div className="p-6">
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Admin Role Management
        </h2>
        <p className="text-gray-600 text-sm">
          Control who does what. Assign roles and define permissions for better
          access governance
        </p>
      </div>

      <div className="space-y-8">
        {/* Admin user action */}
        <div className="space-y-4">
          <Button className="bg-purple-900 hover:bg-purple-950 text-white">
            Admin user action
          </Button>
          <p className="text-sm text-gray-600">
            Manage user roles & permissions
          </p>
        </div>

        {/* API & Developer Config */}
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-medium text-gray-900 mb-4">
              API & Developer Config
            </h3>
          </div>

          <div className="space-y-4 mt-12">
            <div className="space-y-2">
              <Label
                htmlFor="api-rate-limit"
                className="text-sm font-medium text-gray-700"
              >
                Default API Rate Limit (per user type)
              </Label>
              <Input
                id="api-rate-limit"
                type="text"
                placeholder="e.g., 1000 requests/hr"
                className="w-full max-w-sm"
              />
            </div>

            <div className="flex items-center justify-between max-w-sm border-2 shadow-2xl p-3 rounded-xl">
              <Label
                htmlFor="dev-testing"
                className="text-sm font-medium text-gray-700"
              >
                Allow dev testing before live use
              </Label>
              <Switch id="dev-testing" defaultChecked />
            </div>
          </div>
        </div>

        {/* API key management */}
        <div className="space-y-4">
          <Button className="bg-purple-900 hover:bg-purple-950 text-gray-100">
            API key management
          </Button>
          <p className="text-sm text-gray-600">API keys management link</p>
        </div>
      </div>
    </div>
  );
}
