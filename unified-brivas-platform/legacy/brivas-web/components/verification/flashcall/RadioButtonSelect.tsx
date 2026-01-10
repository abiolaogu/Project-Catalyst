import React from "react";
import { useEffect } from "react";
import { useFlashcallServiceStore } from "@/store/userStore";
import { useVerificationStore } from "@/store/verificationStore";

const RadioButtonSelect: React.FC = () => {
  const {
    isFCEnabled,
    enableFCError,
    enableFCisLoading,
    fetchFlashCallServiceStatus,
    toggleFlashCallService,
  } = useVerificationStore();

  useEffect(() => {
    fetchFlashCallServiceStatus();
  }, [fetchFlashCallServiceStatus]);

  const handleToggle = () => {
    if (!enableFCisLoading) {
      toggleFlashCallService();
    }
  };

  const isServiceEnabled = isFCEnabled === true;

  const statusText =
    isFCEnabled === null ? "" : isServiceEnabled ? "Enabled" : "Disabled";

  const statusColor =
    isFCEnabled === null
      ? "bg-gray-300"
      : isServiceEnabled
      ? "bg-green-500"
      : "bg-red-500";

  return (
    <div className="flex flex-col space-y-2">
      {/* {enableError && <p className="text-red-500 text-sm">{enableError}</p>} */}

      <div
        className={`flex items-center border border-neutral-500 rounded-full overflow-hidden w-fit ${
          enableFCisLoading ? "opacity-70" : "cursor-pointer"
        }`}
        onClick={!enableFCisLoading ? handleToggle : undefined}
      >
        <div className="flex items-center px-4 py-2 space-x-3 h-[40px]">
          <div
            className={`h-4 w-4 rounded-full ${statusColor} transition-colors duration-300`}
          ></div>
          <span className="font-medium">{statusText}</span>

          {enableFCisLoading ? (
            <div className="ml-2 h-4 w-4 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
          ) : (
            <button
              className="ml-2 text-blue-600 hover:text-blue-800 transition-colors"
              disabled={enableFCisLoading}
              onClick={(e) => {
                e.stopPropagation();
                handleToggle();
              }}
            >
              {isServiceEnabled ? "Disable" : "Enable"}
            </button>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-500">
        Click to {isServiceEnabled ? "disable" : "enable"} SMS OTP service
      </p>
    </div>
  );
};

export default RadioButtonSelect;
