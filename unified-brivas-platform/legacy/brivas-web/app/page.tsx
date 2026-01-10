"use client";
import React, { useEffect, useState } from "react";
import {
  Copy,
  Eye,
  EyeOff,
  Check,
  Home,
  Shield,
  MessageSquare,
  Server,
  MessageSquareText,
  AudioLines,
  MessageSquareMore,
  CircleCheckBig,
} from "lucide-react";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import Archives from "@/components/assests/archives-img.svg";
import Faq from "@/components/assests/faq-img.svg";
import Reports from "@/components/assests/report-img.svg";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Balanceimage from "@/components/assests/coin.svg";
import { usePerformanceStore } from "@/store/userStore";
import Image from "next/image";
import { useNavigation } from "@/components/layout/NavigationContext";
import { useBalanceStore, useUserStore } from "@/store/userStore";
import Link from "next/link";

interface PerformanceMetric {
  label: string;
  dataKey: string;
  icon: React.ReactNode;
}

interface ResourceItem {
  title: string;
  icon: React.ReactNode;
}
interface ChannelItem {
  title: any;
  icon: any;
}

interface NavSubItem {
  label: string;
  path: string;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  subItems?: NavSubItem[];
}

const DashboardPage = () => {
  const { isSidebarOpen } = useNavigation();
  const [activeNav, setActiveNav] = useState("/dashboard");
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const { userBalance, fetchBalance } = useBalanceStore();
  const [error2, setError2] = useState<string | null>(null);
  const {
    performanceData,
    isLoading,
    error,
    fetchPerformanceData,
    setCurrentSpan,
    currentSpan,
  } = usePerformanceStore();

  useEffect(() => {
    fetchPerformanceData();
  }, [fetchPerformanceData]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchBalance();
        setError2(null);
      } catch (err) {
        setError2((err as Error).message);
      }
    };
    fetchData();
  }, [fetchBalance]);

  const { authData } = useUserStore();

  const toggleExpanded = (path: string) => {
    setExpandedItems((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]
    );
  };

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      icon: <Home className="w-5 h-5" />,
      path: "/dashboard",
    },
    {
      label: "Verification",
      icon: <Shield className="w-5 h-5" />,
      path: "/verification",
      subItems: [
        { label: "SMS OTP", path: "/verification/sms-otp" },
        { label: "Flash Call", path: "/verification/flash-call" },
      ],
    },
    {
      label: "Bulk SMS",
      icon: <MessageSquare className="w-5 h-5" />,
      path: "/bulk-sms",
      subItems: [
        { label: "Reseller Setup", path: "/bulk-sms/reseller-setup" },
        { label: "User Management", path: "/bulk-sms/user-management" },
        { label: "Sender ID", path: "/bulk-sms/sender-id" },
        { label: "Purchase SMS Unit", path: "/bulk-sms/purchase-unit" },
      ],
    },
    {
      label: "Self hosted",
      icon: <Server className="w-5 h-5" />,
      path: "/self-hosted",
      subItems: [
        { label: "SMS MT", path: "/self-hosted/sms-mt" },
        { label: "USSD Pull", path: "/self-hosted/ussd-pull" },
        { label: "Services", path: "/self-hosted/services" },
      ],
    },
  ];

  const isActive = (path: string) => activeNav.startsWith(path);
  const isActiveExact = (path: string) => activeNav === path;

  const performanceMetrics: PerformanceMetric[] = [
    {
      label: "SMS OTP",
      dataKey: "sms-otp",
      icon: (
        <div className="p-2 bg-purple-100 rounded-lg text-purple-500">
          <MessageSquareText className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      ),
    },
    {
      label: "Flash Call",
      dataKey: "flash_call",
      icon: (
        <div className="p-2 bg-purple-100 rounded-lg text-purple-500">
          <AudioLines className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      ),
    },
    {
      label: "SMS MT",
      dataKey: "sms-mt",
      icon: (
        <div className="p-2 bg-purple-100 rounded-lg text-purple-500">
          <MessageSquareMore className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      ),
    },
  ];

  // Map span values to tab values
  const spanToTabValue = {
    "7": "7days",
    "30": "30days",
    "60": "60days",
  };

  // Map tab values to span values
  const tabValueToSpan = {
    "7days": "7",
    "30days": "30",
    "60days": "60",
  };

  const handleTabChange = (value: string) => {
    const span = tabValueToSpan[value as keyof typeof tabValueToSpan];
    if (span) {
      setCurrentSpan(span as "7" | "30" | "60");
    }
  };

  const resources: ResourceItem[] = [
    {
      title: "Archives",
      icon: (
        <div className="p-3 bg-gray-100 hover:bg-gray-300 rounded-lg transition-colors">
          <Image src={Archives} alt="archive image" className="w-6 h-6" />
        </div>
      ),
    },
    {
      title: "FAQ",
      icon: (
        <div className="p-3 bg-gray-100 hover:bg-gray-300 rounded-lg transition-colors">
          <Image src={Faq} alt="faq image" className="w-6 h-6" />
        </div>
      ),
    },
    {
      title: "Reports",
      icon: (
        <div className="p-3 bg-gray-100 hover:bg-gray-300 rounded-lg transition-colors">
          <Image src={Reports} alt="report image" className="w-6 h-6" />
        </div>
      ),
    },
  ];

  const channel: ChannelItem[] = [
    {
      title: "Voice",
      icon: <AudioLines className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11" />,
    },
    {
      title: "SMS",
      icon: (
        <MessageSquareText className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11" />
      ),
    },
    {
      title: "WhatsApp",
      icon: (
        <WhatsAppIcon
          style={{ width: "32", height: "32" }}
          className="sm:!w-10 sm:!h-10 lg:!w-11 lg:!h-11"
        />
      ),
    },
    {
      title: "Verification",
      icon: (
        <CircleCheckBig className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11" />
      ),
    },
  ];

  // State for visibility of each key
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showLiveKey, setShowLiveKey] = useState(false);

  // State for copy confirmation
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedLive, setCopiedLive] = useState(false);

  // Sample API keys (replace with real ones in production)
  const secretKey = authData?.test_secret_key;
  const liveKey = authData?.live_secret_key;

  const handleCopy = async (text: any, setCopied: any) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  return (
    <div
      className={`
        transition-all 
        duration-300 
        bg-gray-50
        ${isSidebarOpen ? "ml-0 sm:ml-64" : "ml-0 sm:ml-16"}
        w-full
        ${isSidebarOpen ? "sm:w-[calc(100%-256px)]" : "sm:w-[calc(100%-64px)]"}
        min-h-screen
        p-3 sm:p-4 md:p-6 lg:p-8
      `}
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col xl:flex-row gap-4 lg:gap-6 xl:gap-8">
          {/* Main Content Area */}
          <div className="flex-1 space-y-4 sm:space-y-6">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 tracking-wide">
              Hello{" "}
              <span className="text-purple-800">{authData?.first_name}</span> 👋
            </h1>

            {/* Performance Metrics */}
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 gap-4">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Performance
                </h2>
                <div className="w-full sm:w-auto">
                  <Tabs
                    defaultValue={spanToTabValue[currentSpan]}
                    onValueChange={handleTabChange}
                  >
                    <TabsList className="bg-purple-100 rounded-xl w-full sm:w-auto grid grid-cols-3 sm:flex">
                      <TabsTrigger value="7days" className="text-xs sm:text-sm">
                        7 Days
                      </TabsTrigger>
                      <TabsTrigger
                        value="30days"
                        className="text-xs sm:text-sm"
                      >
                        30 Days
                      </TabsTrigger>
                      <TabsTrigger
                        value="60days"
                        className="text-xs sm:text-sm"
                      >
                        60 Days
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-purple-700"></div>
                </div>
              ) : error ? (
                <div className="text-center text-red-500 p-4 text-sm">
                  Error: {error}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6">
                  {performanceMetrics.map((metric, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex flex-row items-center gap-2 sm:gap-3">
                        <div>{metric.icon}</div>
                        <div className="text-gray-600 text-xs sm:text-sm font-medium">
                          {metric.label}
                        </div>
                      </div>
                      <div className="font-semibold text-gray-900 text-xl sm:text-2xl lg:text-3xl">
                        {performanceData[metric.dataKey]
                          ? `${performanceData[metric.dataKey]}%`
                          : "0.00%"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Resources */}
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                Resources
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {resources.map((resource, index) => (
                  <div
                    key={index}
                    className="flex flex-row items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  >
                    {resource.icon}
                    <span className="text-gray-900 text-sm font-medium">
                      {resource.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Developers corner */}
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                Developers corner
              </h2>
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <div className="flex flex-col gap-4 sm:gap-6">
                  {/* Secret Key Section */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-800">
                      Test Key
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1 font-mono text-gray-900 bg-purple-50 rounded-lg p-3 border">
                        <div className="overflow-hidden text-xs sm:text-sm break-all">
                          {showSecretKey
                            ? secretKey
                            : "•••••••••••••••••••••••••••••••"}
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end sm:justify-start">
                        <button
                          className="p-2 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                          onClick={() => setShowSecretKey(!showSecretKey)}
                        >
                          {showSecretKey ? (
                            <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                          ) : (
                            <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                          )}
                        </button>
                        <button
                          className="p-2 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                          onClick={() => handleCopy(secretKey, setCopiedSecret)}
                        >
                          {copiedSecret ? (
                            <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live Key Section */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-800">
                      Live Key
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <div className="flex-1 font-mono text-gray-900 bg-purple-50 rounded-lg p-3 border">
                        <div className="overflow-hidden text-xs sm:text-sm break-all">
                          {showLiveKey
                            ? liveKey
                            : "•••••••••••••••••••••••••••••••"}
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end sm:justify-start">
                        <button
                          className="p-2 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                          onClick={() => setShowLiveKey(!showLiveKey)}
                        >
                          {showLiveKey ? (
                            <EyeOff className="w-4 h-4 sm:w-5 sm:h-5" />
                          ) : (
                            <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                          )}
                        </button>
                        <button
                          className="p-2 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                          onClick={() => handleCopy(liveKey, setCopiedLive)}
                        >
                          {copiedLive ? (
                            <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-full xl:w-64 2xl:w-72">
            <div className="xl:sticky xl:top-8 space-y-4 sm:space-y-6">
              {/* Balance Card */}
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <div className="flex flex-row xl:flex-col items-center gap-4 xl:gap-3">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Image
                      src={Balanceimage || "/placeholder.svg"}
                      alt="Balance"
                      width={24}
                      height={24}
                      className="sm:w-8 sm:h-8"
                    />
                  </div>
                  <div className="flex-1 xl:text-center">
                    <div className="text-purple-950 text-xl sm:text-2xl xl:text-3xl 2xl:text-4xl font-medium">
                      {userBalance}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-gray-400">
                      Balance
                    </div>
                  </div>
                  <button className="xl:w-full bg-green-700 hover:bg-green-800 rounded-lg xl:rounded-2xl text-white px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium transition-colors flex-shrink-0">
                    <Link href="/top-up">Add funds</Link>
                  </button>
                </div>
              </div>

              {/* Channels */}
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <h3 className="text-base sm:text-lg font-medium text-center text-gray-900 mb-3 sm:mb-4">
                  Channels
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-3 sm:gap-4">
                  {channel.map((item, index) => (
                    <div
                      key={index}
                      className="flex flex-col items-center p-2 sm:p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="text-purple-950 bg-purple-200 rounded-xl p-2 sm:p-3 hover:bg-purple-300 transition-colors">
                        {item.icon}
                      </div>
                      <span className="text-gray-900 mt-1 sm:mt-2 text-xs sm:text-sm text-center font-medium">
                        {item.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
