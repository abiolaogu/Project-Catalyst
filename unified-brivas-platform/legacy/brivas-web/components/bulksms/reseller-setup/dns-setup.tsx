// import Image from "next/image";
// import React, { useState } from "react";
// import {
//   Paper,
//   Typography,
//   Stepper,
//   Step,
//   StepLabel,
//   TextField,
//   Button,
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableRow,
//   IconButton,
// } from "@mui/material";
// import ContentCopyIcon from "@mui/icons-material/ContentCopy";
// import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
// import DNSimage from "@/components/assests/DNSsetup-img.svg";

// type Props = {};
// interface VerificationStatus {
//   status: "Successful" | "Failed";
//   type: string;
//   error: string;
//   reason: string;
//   ip: string;
// }

// const Dnssetup = (props: Props) => {
//   const [ipAddress] = useState("198.51.100.14");
//   const [isVerificationExpanded, setIsVerificationExpanded] = useState(true);

//   const steps = [
//     "Log in to your DNS provider.",
//     "Go to the DNS management section.",
//     "Create an A Record.",
//     "Point it to the IP address provided by Brivas",
//     "Save and wait for propagation.",
//   ];

//   const verificationStatus: VerificationStatus = {
//     status: "Successful",
//     type: "Outbound",
//     error: "4430",
//     reason: "server unresponsive",
//     ip: "198.51.100.14",
//   };

//   const handleCopyIP = () => {
//     navigator.clipboard.writeText(ipAddress);
//   };
//   return (
//     <div className="flex justify-between">
//       <div className="max-w-4xl mx-auto p-6">
//         <div className="p-6">
//           <h1 className="font-semibold text-2xl mb-2">DNS Setup Guide</h1>

//           <div className=" mb-8">
//             Configure your DNS settings to link your domain. Follow the
//             step-by-step guide and verify your setup to go live.
//           </div>

//           <div className="mb-8 ">
//             {steps.map((step, index) => (
//               <div
//                 key={index}
//                 className="flex  items-center mb-4 last:mb-0 bg-gray-200 p-2 rounded-lg"
//               >
//                 <div className="bg-purple-800 text-white rounded-md px-2 py-1 text-sm mr-3 my-2">
//                   Step {index + 1}
//                 </div>
//                 <div className="mt-1">{step}</div>
//               </div>
//             ))}
//           </div>

//           <div className="mb-4 mt-12">
//             <div className="mb-4 font-semibold  mt-12">IP Generation</div>
//             <div className="flex gap-2">
//               <TextField
//                 value={ipAddress}
//                 disabled
//                 size="small"
//                 className="bg-gray-50"
//               />
//               <Button
//                 variant="contained"
//                 onClick={handleCopyIP}
//                 className="bg-purple-800 hover:bg-purple-900"
//                 startIcon={<ContentCopyIcon />}
//               >
//                 Copy IP
//               </Button>
//               <Button
//                 variant="contained"
//                 className="bg-emerald-600 hover:bg-emerald-700"
//               >
//                 Verify Domain
//               </Button>
//             </div>
//           </div>

//           <div>
//             <div
//               className="flex items-center cursor-pointer mb-4 mt-12"
//               onClick={() => setIsVerificationExpanded(!isVerificationExpanded)}
//             >
//               <div className="mr-2 mb-4 font-semibold ">
//                 DNS verification status
//               </div>
//               <KeyboardArrowDownIcon
//                 className={`transform transition-transform ${
//                   isVerificationExpanded ? "rotate-180" : ""
//                 }`}
//               />
//             </div>

//             {isVerificationExpanded && (
//               <Table size="small">
//                 <TableHead className="font-semibold">
//                   <TableRow className="font-semibold">
//                     <TableCell>Status</TableCell>
//                     <TableCell>Type</TableCell>
//                     <TableCell>Error</TableCell>
//                     <TableCell>Reason</TableCell>
//                     <TableCell>IP</TableCell>
//                   </TableRow>
//                 </TableHead>
//                 <TableBody>
//                   <TableRow>
//                     <TableCell>
//                       <span className="text-emerald-600 font-medium">
//                         {verificationStatus.status}
//                       </span>
//                     </TableCell>
//                     <TableCell>{verificationStatus.type}</TableCell>
//                     <TableCell className="text-gray-500">
//                       {verificationStatus.error}
//                     </TableCell>
//                     <TableCell className="text-gray-500">
//                       {verificationStatus.reason}
//                     </TableCell>
//                     <TableCell className="text-gray-500">
//                       {verificationStatus.ip}
//                     </TableCell>
//                   </TableRow>
//                 </TableBody>
//               </Table>
//             )}
//           </div>

//           <div className="mt-14">
//             <Button
//               variant="contained"
//               className="bg-purple-800 hover:bg-purple-900"
//             >
//               Save setup
//             </Button>
//           </div>
//         </div>
//       </div>
//       <div className=" absolute bottom-1 right-2">
//         <Image src={DNSimage} alt="" width={296} height={296} />
//       </div>
//     </div>
//   );
// };

// export default Dnssetup;
