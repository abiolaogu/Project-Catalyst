import React from "react";
import Smsmtplaceholderimage from "@/components/assests/sms-mt-placeholder-img.svg";
import Smsmtcardimage from "@/components/assests/sms-mt-card-img.svg";
import Smsmticon1 from "@/components/assests/sms-mt-icon1.svg";
import Smsmticon2 from "@/components/assests/sms-mt-icon2.svg";
import Smsmticon3 from "@/components/assests/sms-mt-icon3.svg";
import Smsmticon4 from "@/components/assests/sms-mt-icon4.svg";
import Smsmticon5 from "@/components/assests/sms-mt-icon5.svg";
import Smsmticon6 from "@/components/assests/sms-mt-icon6.svg";
import Image from "next/image";
import { Button } from "@/components/ui/button";

import { FC } from "react";

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
}

const FeatureCard: FC<FeatureCardProps> = ({ icon, title, description }) => (
  <div className="flex flex-col items-center p-6 bg-white shadow-xl rounded-xl">
    <div className="mb-4">
      <Image src={icon} alt={title} width={67} height={67} />
    </div>
    <h3 className="text-gray-900 font-semibold text-center mb-3">{title}</h3>
    <p className="text-gray-500 text-xs text-center">{description}</p>
  </div>
);

type Props = {};

const Overview = (props: Props) => {
  const features = [
    {
      icon: Smsmticon1,
      title: "Two-Way Messaging",
      description:
        "Enable seamless communication between businesses and customers by sending (MT) and receiving (MO) SMS",
    },
    {
      icon: Smsmticon2,
      title: "Automated Notifications",
      description:
        "Use MT SMS to send real-time alerts, OTPs, and reminders for transactions, appointments, and security verifications.",
    },
    {
      icon: Smsmticon3 ,
      title: "Customer Engagement",
      description:
        "Leverage MO SMS for surveys, feedback collection, and interactive promotions where users can respond to messages.",
    },
    {
      icon: Smsmticon4 ,
      title: "Bulk SMS Campaigns",
      description:
        "Use MT SMS to deliver mass messaging for marketing, updates, or service announcements to a large audience.",
    },
    {
      icon: Smsmticon5 ,
      title: "Shortcodes & Keywords",
      description:
        "Implement MO SMS with custom shortcodes for user-initiated actions like subscriptions, voting, or customer support.",
    },
    {
      icon: Smsmticon6 ,
      title: "Service Activation & Authentication",
      description:
        "Utilize MO SMS for user-initiated service requests and MT SMS for confirmations, status updates, and authentication.",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div>
        <div>
          <div className="container mx-auto px-4">
            <h1 className="text-2xl font-medium text-gray-900 mb-4">
              USSD Pull Service
            </h1>
            <p className="text-sm">
              {/* Lorem ipsum dolor sit amet consectetur adipisicing elit. Labore
              officia sapiente molestias vero asperiores consequatur adipisci
              commodi. */}
            </p>
            <div className="grid grid-cols-12 gap-8 py-12">
              {/* Left Column - Image */}
              <div className="col-span-12 lg:col-span-7">
                <div className="relative">
                  <div className="rounded-lg overflow-hidden">
                    <Image
                      src={Smsmtplaceholderimage}
                      alt="SMS Mobile Service"
                      width={800}
                      height={500}
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column - Card */}
              <div className="col-span-12 lg:col-span-5 flex flex-col items-center space-y-6">
                <div className="flex flex-col items-center p-6 bg-white shadow-xl rounded-xl w-[309px] h-[207px]">
                  <div className="mb-4">
                    <Image src={Smsmtcardimage} alt="" width={67} height={67} />
                  </div>
                  <h3 className="text-gray-900 font-semibold text-center mb-3">
                    Lorem, ipsum dolor.
                  </h3>
                  <p className="text-gray-500 text-sm text-center">
                    Lorem ipsum dolor sit amet, consectetur adipisicing elit.
                    Explicabo nulla aperiam ex.
                  </p>
                </div>
                <Button className="bg-purple-950">Contact Sales</Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-2xl font-medium text-gray-900 mb-12">
          What's possible with USSD Pull?
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Overview;
