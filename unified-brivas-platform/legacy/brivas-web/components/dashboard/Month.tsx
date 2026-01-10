import React from "react";
import Image from "next/image";
import color1 from "@/components/assests/pink.svg";
import color3 from "@/components/assests/green.svg";
import color4 from "@/components/assests/yellow.svg";
import color6 from "@/components/assests/red.svg";
import color5 from "@/components/assests/purple.svg";
import color2 from "@/components/assests/black.svg";
import letteri from "@/components/assests/i-info.svg";

const Month = () => {
  const cardImages = [color1, color2, color3, color4, color5, color6];
  const cardTexts = [
    { title: "Outgoing", percentage: "2.00%" },
    { title: "Delivered", percentage: "0.00%" },
    { title: "Pending", percentage: "0.00%" },
    { title: "Failed", percentage: "0.00%" },
    { title: "Rejected", percentage: "0.00%" },
    { title: "No Receipt", percentage: "0.00%" },
  ];

  return (
    <div className="flex gap-10 ml-10 mt-10 absolute left-7">
      {cardImages.map((image, index) => (
        <div
          key={index}
          className="bg-white w-[150px] h-[71px] rounded-2xl shadow-md flex flex-col items-center p-4 text-black"
        >
          {/* Top Section */}
          <div className="flex items-center gap-2 ">
            <div className="w-[6px] h-[6px]">
              <Image
                src={image}
                alt={`color-${index + 1}`}
                layout="responsive"
              />
            </div>
            <div className="text-[16px] font-Work Sans font-thin">
              {cardTexts[index].title}
            </div>
            <div className="w-[10px] h-[10px]">
              <Image src={letteri} alt="info" layout="responsive" />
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



