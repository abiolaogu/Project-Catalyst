// "use client";

// import React, { useState, useEffect } from "react";
// import { Upload, Info, Check } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label";
// // import RadioGroup from '@mui/material/RadioGroup'
// // import { Label } from "@/components/ui/label"
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import { CloudUpload } from "lucide-react";
// import { Trash } from "lucide-react"; // Import the Trash icon

// import { Progress } from "@/components/ui/progress";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
// } from "@/components/ui/card";

// export default function CustomizeResellerPlatform() {
//   const [file, setFile] = useState<File | null>(null);
//   const [newsletter, setNewsletter] = useState("yes");
//   const [notes, setNotes] = useState("");
//   const [progress, setProgress] = useState(0); // Start with 0

//   useEffect(() => {
//     // Simulate progress after a file is uploaded
//     if (file) {
//       const timer = setInterval(() => {
//         setProgress((prev) => (prev < 100 ? prev + 10 : 100));
//       }, 300);

//       return () => clearInterval(timer);
//     }
//   }, [file]);

//   const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
//     e.preventDefault();
//     const droppedFile = e.dataTransfer.files[0];
//     if (droppedFile && droppedFile.type.startsWith("image/")) {
//       setFile(droppedFile);
//       setProgress(0); // Reset progress on new file upload
//     }
//   };

//   const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const selectedFile = e.target.files?.[0];
//     if (selectedFile) {
//       setFile(selectedFile);
//       setProgress(0); // Reset progress on new file upload
//     }
//   };

//   return (
//     <div className="max-w-2xl mx-auto p-4 space-y-8 border">
//       <div className="space-y-2">
//         <h1 className="text-2xl font-medium trackit">
//           Customize Your Reseller Platform
//         </h1>
//         <p className="text-muted-foreground leading-tight">
//           Fill out the form below to define the content and layout of your
//           reseller website. Our team will configure it based on your
//           preferences.
//         </p>
//       </div>

//       <div className="space-y-8 max-w-2xl">
//         <h1 className="text-2xl font-medium ">Additional Features</h1>

//         <div className="space-y-4">
//           <Label className="text-lg font-semibold font-sans">
//             Newsletter Signup
//           </Label>
//           <div className="space-y-4 border p-4 w-[536px] h-[88px]">
//             <RadioGroup defaultValue="yes" className="flex flex-row gap-4">
//               <div className="flex items-center space-x-2">
//                 <RadioGroupItem
//                   value="yes"
//                   id="yes"
//                   className="border-2 border-gray-300 text-green-500 focus:border-green-500 focus:ring-green-500"
//                 />
//                 <Label htmlFor="yes" className="cursor-pointer">
//                   Yes
//                 </Label>
//               </div>
//               <div className="flex items-center space-x-2">
//                 <RadioGroupItem
//                   value="no"
//                   id="no"
//                   className="border-2 border-gray-300 text-green-500 focus:border-green-500 focus:ring-green-500"
//                 />
//                 <Label htmlFor="no" className="cursor-pointer">
//                   No
//                 </Label>
//               </div>
//             </RadioGroup>

//             <div className="flex items-center gap-2 text-xs text-muted-foreground">
//               Would you like to include a newsletter signup form on your
//               website?
//             </div>
//           </div>

//           <div className="space-y-4 flex flex-col">
//             <label className="text-lg font-semibold font-sans ">
//               Additional notes
//             </label>
//             <textarea placeholder="" className="border w-[600px]" />
//             <p className="text-xs text-muted-foreground">
//               Let us know if there is anything else you'd like to include on
//               your website.
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="flex flex-col  justify-between items-center">
//         <CardHeader>
//           <h2 className="text-xl font-medium">Upload Company Logo</h2>
//         </CardHeader>
//         <CardContent>
//           <div
//             className="border-2 border-dashed rounded-lg p-8 text-center  w-[300px] h-[190px]"
//             onDragOver={(e) => e.preventDefault()}
//             onDrop={handleFileDrop}
//           >
//             <div className="flex justify-center">
//               {/* <Upload className="h-10 w-10 text-muted-foreground" /> */}
//               <CloudUpload className="h-10 w-10 text-muted-foreground" />
//             </div>
//             <div className="">
//               <p className="text-sm">Drag & drop files or</p>
//               <label
//                 htmlFor="file-upload"
//                 className="hover:underline cursor-pointer text-sm text-[#118959]"
//               >
//                 Browse
//               </label>
//               <p className="text-xs text-[#787878]">
//                 Upload a high-quality image in 200x200 pixels
//               </p>
//               <p className="text-xs text-[#787878]">
//                 {" "}
//                 for your website logo. PNG format recommended.
//               </p>
//               <input
//                 id="file-upload"
//                 type="file"
//                 className="hidden"
//                 accept="image/*"
//                 onChange={handleFileSelect}
//               />
//             </div>
//           </div>
//           {file && (
//             <div>
//               <h3 className="mt-4 text-center">Status</h3>

//               <div className="mt-5 ml-9 flex items-center justify-between">
//                 <div className="w-[250px] border border-gray-300 rounded-lg p-4">
//                   <div className="flex justify-between items-center">
//                     <span className="text-sm font-medium">{file.name}</span>
//                     <div
//                       className="flex items-center justify-center rounded-full bg-red-500 p-1 cursor-pointer"
//                       onClick={() => setFile(null)} // Add the delete functionality
//                     >
//                       <Trash className="h-5 w-5 text-white" />
//                     </div>
//                   </div>
//                   <Progress
//                     value={progress}
//                     className="h-2 w-[220px] bg-green-500 my-2"
//                   />
//                   <div className="mt-1">
//                     <span className="text-sm text-muted-foreground">
//                       {(file.size / 1024 / 1024).toFixed(2)} MB
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}
//         </CardContent>
//       </div>
//       <div></div>
//       <div className="flex items-center justify-between"></div>
//       <div className="flex justify-between gap-4 pt-4">
//         <Button className=" w-[170px] h-[44px] rounded-none bg-white border text-black">
//           Back
//         </Button>
//         <Button className="bg-emerald-600 hover:bg-emerald-700 rounded-none">
//           Submit Website Configuration
//         </Button>
//       </div>

//       <p className="text-sm text-muted-foreground text-center">
//         Our team will use the provided information to configure your website.
//         You will be notified once it's ready for review.
//       </p>
//     </div>
//   );
// }
