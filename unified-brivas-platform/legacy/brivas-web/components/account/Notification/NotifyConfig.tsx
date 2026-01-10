"use client";

import { PencilIcon } from "lucide-react";
import Switch from "@mui/material/Switch";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import { Button } from "@/components/ui/button";

export default function NotifyConfig() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl w-full">
        <div className="mb-6">
          <h1 className="text-lg sm:text-xl font-semibold mb-2">
            Notification configuration
          </h1>
          <p className="text-[#282828] text-sm sm:text-base">
            Customize your notification preferences to receive alerts and updates
            based on your needs.
          </p>
        </div>

        <div className="space-y-8 border rounded-lg bg-white shadow-md p-4 sm:p-6 lg:p-8">
          {/* Email Section */}
          <div className="space-y-4">
            <label className="font-semibold text-base">Email</label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1 w-full sm:w-auto flex items-center gap-2">
                <input
                  type="email"
                  placeholder="testmail@brivas.com"
                  className="w-full h-11 border rounded-lg bg-[#8C8C8C24] px-4"
                />
                <button className="text-gray-400 hover:text-gray-600">
                  <BorderColorIcon className="!w-5 !h-5" />
                </button>
              </div>
              <Button className="w-full sm:w-auto bg-purple-900 hover:bg-purple-800 rounded-lg px-6 py-3">
                Save
              </Button>
            </div>
          </div>

          {/* Low Balance Threshold Section */}
          <div className="space-y-4">
            <label className="font-semibold text-base">Low balance threshold</label>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1 w-full sm:w-auto flex items-center gap-2">
                <input
                  type="number"
                  placeholder="500"
                  className="w-full h-11 border rounded-lg bg-[#8C8C8C24] px-4"
                />
                <button className="text-gray-400 hover:text-gray-600">
                  <BorderColorIcon className="!w-5 !h-5" />
                </button>
              </div>
              <Button className="w-full sm:w-auto bg-purple-900 hover:bg-purple-800 rounded-lg px-6 py-3">
                Save
              </Button>
            </div>
          </div>

          {/* Product Notification Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-3 gap-3">
            <div className="flex-1">
              <h3 className="font-semibold text-base sm:text-lg">
                Product notification
              </h3>
              <p className="text-gray-500 text-sm">
                Lorem ipsum dolor sit amet consectetur. Quis morbi nulla
              </p>
            </div>
            <Switch
              defaultChecked
              size="small"
              sx={{ color: "green", "& .Mui-checked": { color: "green" } }}
            />
          </div>

          {/* Monthly Report Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-3 gap-3">
            <div className="flex-1">
              <h3 className="font-semibold text-base sm:text-lg">Monthly report</h3>
              <p className="text-gray-500 text-sm">
                Lorem ipsum dolor sit amet consectetur. Quis morbi nulla
              </p>
            </div>
            <Switch
              defaultChecked
              size="small"
              sx={{ color: "green", "& .Mui-checked": { color: "green" } }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}