"use client";

import { useFormStore } from "@/store/resellerStore";
import { Button } from "@/components/ui/button";

export function Publish() {
  const { publishTemplate, isLoading, error, setCurrentStep, success } =
    useFormStore();

  const handlePublish = async () => {
    await publishTemplate();
    // Handle successful publish (e.g., show success message, navigate to dashboard)
  };

  return (
    <div className="space-y-6 flex flex-col gap-2 items-center justify-center ">
      <h2 className="text-xl font-semibold">Publish Your Website</h2>
      <p>Review your settings and click 'Publish' to make your website live.</p>
      <div>
        {error && <p className="text-red-500">{error}</p>}
        {success && <p className="text-green-500">{success}</p>}
      </div>

      <div className="flex justify-between gap-4 mt-8">
        <Button
          onClick={() => setCurrentStep(4)}
          className="bg-white text-black"
          disabled={isLoading}
        >
          Back
        </Button>
        <Button onClick={handlePublish} disabled={isLoading}>
          {isLoading ? "Publishing..." : "Publish"}
        </Button>
      </div>
    </div>
  );
}
