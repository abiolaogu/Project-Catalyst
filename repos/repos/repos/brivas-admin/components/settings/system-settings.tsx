"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PlatformPreferences from "./platform-prefrences";
import NotificationsAlerts from "@/components/settings/notification-alerts";
import {SecuritySettings} from "./security-settings";
import AdminRoleManagement from "./admin-role-management";
import LegalCompliance from "./legal-and-complaince";
// import SecuritySettings from "./security-settings"
// import AdminRoleManagement from "./admin-role-management"
// import LegalCompliance from "./legal-compliance"

export default function SystemSettings() {
  return (
    <>
      <div className="p-6 border-b">
        <h1 className="text-2xl font-semibold text-gray-900">
          System settings
        </h1>
        <p className="text-gray-600 mt-1">
          Setup and edit system settings and preference
        </p>
      </div>
      <div className="max-w-full mx-auto rounded-lg shadow-sm">
        {/* Tabs */}
        <Tabs defaultValue="platform-preferences" className="w-full">
          <TabsList className="w-full justify-start h-auto p-0 bg-transparent border-b rounded-none">
            <TabsTrigger
              value="platform-preferences"
              className="border-b-3 rounded-b-none data-[state=active]:border-b-purple-500 data-[state=active]:bg-transparent px-6 py-3"
            >
              Platform Preferences
            </TabsTrigger>
            {/* <TabsTrigger
              value="notifications-alerts"
              className="border-b-3 rounded-b-none data-[state=active]:border-b-purple-500 data-[state=active]:bg-transparent px-6 py-3"
            >
              Notifications & Alerts
            </TabsTrigger> */}
            {/* <TabsTrigger
              value="security-settings"
              className="border-b-3 rounded-b-none data-[state=active]:border-b-purple-500 data-[state=active]:bg-transparent px-6 py-3"
            >
              Security Settings
            </TabsTrigger> */}
            {/* <TabsTrigger
              value="admin-role-management"
              className="border-b-3 rounded-b-none data-[state=active]:border-b-purple-500 data-[state=active]:bg-transparent px-6 py-3"
            >
              Admin Role Management
            </TabsTrigger> */}
            <TabsTrigger
              value="legal-compliance"
              className="border-b-3 rounded-b-none data-[state=active]:border-b-purple-500 data-[state=active]:bg-transparent px-6 py-3"
            >
              Legal & Compliance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="platform-preferences" className="mt-0 bg-white">
            <PlatformPreferences />
          </TabsContent>

          <TabsContent value="notifications-alerts" className="mt-0 bg-white">
            <NotificationsAlerts />
          </TabsContent>

          <TabsContent value="security-settings" className="mt-0 bg-white">
            <SecuritySettings />
          </TabsContent>

          <TabsContent value="admin-role-management" className="mt-0 bg-white">
            <AdminRoleManagement />
          </TabsContent>

          <TabsContent value="legal-compliance" className="mt-0 bg-white">
            <LegalCompliance />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
