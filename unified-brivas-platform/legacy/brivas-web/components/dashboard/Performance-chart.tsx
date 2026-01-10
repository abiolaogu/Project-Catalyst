import React from "react";
import Image from "next/image";
import italic from "@/components/assests/italicicon.svg";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Month from "./Month";

const LogSection = () => {
  return (
    <div className="flex justify-between items-center bg-white rounded-md shadow-sm p-4 w-full h-[62px]">
      {/* Left Parent Div */}
      <div className="flex items-center gap-2">
        <div className="text-[24px] font-light">Performance</div>
        <div>
          <Image src={italic} alt="italicicon" />
        </div>
      </div>

      {/* Right Parent Div */}
      <div className="mt-3">
        <div className="flex justify-between items-center">
          <Tabs defaultValue="7days" className="">
            <TabsList className="bg-purple-100 rounded-xl">
              <TabsTrigger value="7days">7 Days</TabsTrigger>
              <TabsTrigger value="30days">30 Days</TabsTrigger>
              <TabsTrigger value="60days">60 Days</TabsTrigger>
            </TabsList>
            <TabsContent value="7days">
              <div>
                <Month />
              </div>
            </TabsContent>
            <TabsContent value="30days">
              
              <div>
                30days
                <Month />
              </div>
            </TabsContent>
            <TabsContent value="60days">
            
              <div>
                60days
                <Month />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default LogSection;
