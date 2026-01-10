// "use client";

// import { useEffect, useState } from "react";
// import {
//   Card,
//   CardContent,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// // import { TiTick } from "react-icons/ti";
// import {
//   Globe,
//   LayoutTemplate,
//   FilePenLine,
//   Router,
//   CirclePlay,
// } from "lucide-react";
// import { useNavigation } from "@/components/layout/NavigationContext";
// import Domainsetup from "./domain-setup";
// import Template from "./template";
// import Dnssetup from "./dns-setup";
// import Publish from "./publish";
// import Customize from "./customize";
// import { useCustomDomainStore } from "@/store/userStore";
// import Link from "next/link";

// const steps = [
//   {
//     id: <Globe />,
//     name: "Domain Setup",
//     fields: ["country"],
//   },
//   {
//     id: <LayoutTemplate />,
//     name: "Template",
//   },
//   {
//     id: <FilePenLine />,
//     name: "Edit Template",
//   },
//   {
//     id: <Router />,
//     name: "DNS Setup",
//   },
//   {
//     id: <CirclePlay />,
//     name: "Publish",
//   },
// ];

// export function MultiStepForm() {
//   const [previousStep, setPreviousStep] = useState(0);
//   const [currentStep, setCurrentStep] = useState(1);
//   const { isSidebarOpen } = useNavigation();
//   const { isValid } = useCustomDomainStore();

//   const prev = () => {
//     if (currentStep > 1) {
//       setCurrentStep(currentStep - 1);
//     }
//   };

//   // const next = () => {
//   //   if (currentStep < steps.length + 1) {
//   //     setCurrentStep(currentStep + 1);
//   //   }
//   // };

//   // useEffect(() => {
//   //   if (isValid) {
//   //     handleNext();
//   //   }
//   // }, [isValid]);

//   const handleNext = () => {
//     // For step 1 (domain check), only proceed if domain is valid
//     if (currentStep === 1 && !isValid) {
//       return;
//     }

//     if (currentStep < steps.length + 1) {
//       setCurrentStep((prev) => prev + 1);
//     }
//   };

//   const handleBack = () => {
//     if (currentStep > 1) {
//       setCurrentStep((prev) => prev - 1);
//     }
//   };

//   const isNext = isValid && currentStep < steps.length;

//   return (
//     <div className="flex-1 min-h-full bg-slate-50">
//       {/* Main container */}
//       <div
//         className={`w-full transition-all duration-300 absolute top-12 left-1 ${
//           isSidebarOpen ? "pl-64" : "pl-20"
//         }`}
//       >
//         {/* Stepper section */}
//         <div className="w-full bg-slate-100 py-8">
//           <h1 className="text-center text-xl font-semibold py-8 ">
//             Reseller Account Setup
//           </h1>

//           {/* Stepper container */}
//           <div className="px-4 mx-auto w-full max-w-6xl">
//             <div className="flex justify-between items-center">
//               {steps.map((step, i) => (
//                 <div
//                   key={i}
//                   className="relative flex flex-col items-center flex-1"
//                 >
//                   {/* Connector lines */}
//                   {i > 0 && (
//                     <div className="absolute right-2/4 top-1/3 h-1 w-full -translate-y-2/4 bg-purple-200" />
//                   )}

//                   {/* Step circle */}
//                   <div
//                     className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-lg font-semibold text-white
//                     ${
//                       currentStep === i
//                         ? "bg-white"
//                         : i < currentStep || currentStep === steps.length - 1
//                         ? "bg-purple-950"
//                         : "bg-white"
//                     }`}
//                   >
//                     {i < currentStep ||
//                     (currentStep === steps.length - 1 &&
//                       i === steps.length - 1) ? (
//                       <div
//                         className={`text-sm ${
//                           currentStep === i
//                             ? "text-slate-500"
//                             : i < currentStep ||
//                               currentStep === steps.length - 1
//                             ? "text-white"
//                             : "text-slate-500"
//                         }`}
//                       >
//                         {step.id}
//                       </div>
//                     ) : (
//                       <div
//                         className={`text-sm ${
//                           currentStep === i
//                             ? "text-black"
//                             : i < currentStep ||
//                               currentStep === steps.length - 1
//                             ? "text-slate-500"
//                             : "text-black"
//                         }`}
//                       >
//                         {step.id}
//                       </div>
//                     )}
//                   </div>

//                   {i < steps.length - 1 && (
//                     <div className="absolute left-2/4 top-1/3 h-1 w-full -translate-y-2/4 bg-black/10" />
//                   )}

//                   {/* Step label */}
//                   <p
//                     className={`mt-2 text-sm font-medium
//                   ${
//                     i < currentStep || currentStep === steps.length - 1
//                       ? "text-gray-900"
//                       : "text-gray-500"
//                   }`}
//                   >
//                     {step.name}
//                   </p>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* Content section */}
//         <div className="w-full bg-white min-h-[calc(100vh-16rem)]">
//           <div className="max-w-4xl mx-auto px-4 py-9">
//             <div className="text-center text-slate-500 text-lg mb-8">
//               {currentStep === 1
//                 ? "Domain Setup"
//                 : currentStep === 2
//                 ? "Template"
//                 : currentStep === 3
//                 ? "Edit Template"
//                 : currentStep === 4
//                 ? "DNS Setup"
//                 : currentStep === 5
//                 ? "DNS Setup"
//                 : "Done"}
//             </div>

//             {/* Form content */}
//             <div className="p-">
//               <div className="space-y-6">
//                 {currentStep === 1 && (
//                   <div className="min-h-64">
//                     <Domainsetup />
//                   </div>
//                 )}
//                 {currentStep === 2 && (
//                   <div className="min-h-64">
//                     <Template />
//                   </div>
//                 )}
//                 {currentStep === 3 && (
//                   <div className="min-h-64">
//                     <Customize />
//                   </div>
//                 )}
//                 {currentStep === 4 && (
//                   <div className="min-h-64">
//                     <Dnssetup />
//                   </div>
//                 )}
//                 {currentStep === 5 && (
//                   <div className="min-h-64">
//                     <Publish />
//                   </div>
//                 )}
//               </div>

//               {/* Navigation buttons */}
//               <div className="flex mt-8 pt-4  gap-6">
//                 {currentStep === 1 ? (
//                   <Link href='/'>
                  
                  
//                   <button
//                     type="button"
//                     // disabled={currentStep === 1}
//                     className={`rounded  px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-inset ring-black hover:bg-purple-950 disabled:cursor-not-allowed disabled:opacity-50 bg-white text-purple-900 hover:text-white `}
//                   >
//                     I dont have a domain
//                   </button>
//                   </Link>
//                 ) : (
//                   <button
//                     type="button"
//                     onClick={prev}
//                     className={`rounded  px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-inset ring-black hover:bg-purple-950 disabled:cursor-not-allowed disabled:opacity-50 ${
//                       currentStep === 1
//                         ? "bg-white text-purple-900 hover:text-white"
//                         : "text-white bg-purple-300"
//                     }`}
//                   >
//                     Previous
//                   </button>
//                 )}
//                 {currentStep === 1 ? (
//                   <button
//                     type="button"
//                     onClick={handleNext}
//                     disabled={!isNext}
//                     className={`rounded px-4 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-black hover:bg-purple-300 disabled:cursor-not-allowed disabled:opacity-50 bg-purple-950`}
//                   >
//                     Verify
//                   </button>
//                 ) : (
//                   <button
//                     type="button"
//                     onClick={handleNext}
//                     disabled={!isNext}
//                     className={`rounded px-4 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-black hover:bg-purple-950 disabled:cursor-not-allowed disabled:opacity-50 bg-purple-${
//                       isNext ? "950" : "300"
//                     }`}
//                   >
//                     {currentStep === steps.length + 1 ? "Submit" : "Next"}
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
