"use client";
import Image from "next/image";
import color1 from "@/components/assests/pink.svg";
import color3 from "@/components/assests/green.svg";
import color4 from "@/components/assests/yellow.svg";
import color2 from "@/components/assests/black.svg";
import letteri from "@/components/assests/i-info.svg";
import { useVerificationStore } from "@/store/verificationStore";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const Month = () => {
  const { flashCallData, errorFlashCallMetric, loadingFlashCallMetric } =
    useVerificationStore();

  // Format percentage with 2 decimal places
  const formatPercentage = (value: number | undefined) => {
    if (value === undefined) return "0.00%";
    return `${value.toFixed(2)}%`;
  };

  const cardImages = [color2, color3, color4];

  // Calculate outgoing percentage (this isn't in the API response)
  // For this example, I'm setting outgoing to 100%
  // You may need to adjust this based on your actual business logic
  // const outgoingPercentage = 100

  const cardTexts = [
    // { title: "Outgoing", percentage: formatPercentage(outgoingPercentage) },
    {
      title: "Delivered",
      percentage: formatPercentage(flashCallData?.percentages.delivered),
    },
    {
      title: "Pending",
      percentage: formatPercentage(flashCallData?.percentages.pending),
    },
    {
      title: "Failed",
      percentage: formatPercentage(flashCallData?.percentages.failed),
    },
  ];

  if (loadingFlashCallMetric) {
    return (
      <div className="flex gap-10 justify-center items-center">
        <Skeleton className="h-w-[150px] h-[25px] rounded-xl" />
        <Skeleton className="h-w-[150px] h-[25px] rounded-xl" />
        <Skeleton className="h-w-[150px] h-[25px] rounded-xl" />
      </div>
    );
  }

  if (errorFlashCallMetric) {
    return (
      <div className="flex justify-center items-center ml-10 mt-10 absolute left-56 text-red-500">
        Error loading metrics: {errorFlashCallMetric}
      </div>
    );
  }

  return (
    <div className="flex gap-10 ml-72 mt-10 justify-center items-center absolute left-56">
      {cardImages.map((image, index) => (
        <div
          key={index}
          className="bg-white w-[150px] h-[71px] rounded-2xl shadow-md flex flex-col items-center p-4 text-black"
        >
          {/* Top Section */}
          <div className="flex items-center gap-2 ">
            <div className="w-[6px] h-[6px]">
              <Image
                src={image || "/placeholder.svg"}
                alt={`color-${index + 1}`}
                layout="responsive"
              />
            </div>
            <div className="text-[16px] font-Work Sans font-thin">
              {cardTexts[index].title}
            </div>
            <div className="w-[10px] h-[10px]">
              <Image
                src={letteri || "/placeholder.svg"}
                alt="info"
                layout="responsive"
              />
            </div>
          </div>
          {/* Bottom Section */}
          <div className="text-center text-[20px] font-medium">
            {cardTexts[index].percentage}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Month;
