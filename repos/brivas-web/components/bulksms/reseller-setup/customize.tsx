// "use client";

// import Box from "@mui/material/Box";
// import Tabs from "@mui/material/Tabs";
// import Tab from "@mui/material/Tab";
// import React, { useEffect, useState } from "react";
// import Basicinfo from "./basic-info";
// import Webcontent from "./website-content";
// import Features from "./additional-feature";
// import { ChevronRight, Loader2 } from "lucide-react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Label } from "@/components/ui/label";
// import { Input } from "@/components/ui/input";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Button } from "@/components/ui/button";
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import { CloudUpload } from "lucide-react";
// import { Trash } from "lucide-react"; // Import the Trash icon
// import { Progress } from "@/components/ui/progress";
// import { Controller, useForm } from "react-hook-form";
// import { TemplatePublishStore } from "@/store/userStore";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { templatePublishSchema, type TemplatePublishData } from "@/lib/schema";
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
// import { HexColorPicker } from "react-colorful";

// export default function Customize() {
//   const {
//     control,
//     register,
//     handleSubmit,
//     formState: { errors },
//     watch,
//     setValue,
//   } = useForm<TemplatePublishData>({
//     resolver: zodResolver(templatePublishSchema),
//     defaultValues: {
//       primaryColor: "#000000",
//       secondaryColor: "#ffffff",
//     },
//   });
//   // const primaryColor = watch("primaryColor");
//   // const secondaryColor = watch("secondaryColor");
//   // const [value, setValue] = useState(0);

//   // const handleChange = (event: React.SyntheticEvent, newValue: number) => {
//   //   setValue(newValue);
//   // };
//   // const [formData, setFormData] = useState({
//   //   resellerName: "",
//   //   websiteTitle: "",
//   //   supportEmail: "",
//   //   supportPhone: "",
//   //   physicalAddress: "",
//   //   primaryColor: "#184DFA",
//   //   secondaryColor: "#F39C12",
//   // });

//   // const handleSubmit = (e: React.FormEvent) => {
//   //   e.preventDefault();
//   //   console.log(formData);
//   // };

//   const { isLoading, error, success, publishTemplate } = TemplatePublishStore();

//   const onSubmit = async (data: TemplatePublishData) => {
//     console.log(data);
//     await publishTemplate(data);
//   };

//   const [file, setFile] = useState<File | null>(null);
//   const [progress, setProgress] = useState(0); // Start with 0

//   useEffect(() => {
//     //progress after a file is uploaded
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
//     <div className="w-full p-6">
//       <div className="min-h-screen p-4 md:p-8 ">
//         <ScrollArea className="h-screen">
//           <Card className="max-w-4xl mx-auto">
//             <CardHeader>
//               <h1 className="text-2xl font-medium ">
//                 Customize Your Reseller Platform
//               </h1>
//               <CardDescription className="text-sm text-[#787878]">
//                 Fill out the form below to define the content and layout of your
//                 reseller website. Our team will configure it based on your
//                 preferences.
//               </CardDescription>
//             </CardHeader>
//             <CardContent>
//               <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
//                 {/* Basic Information */}
//                 <div className="space-y-6">
//                   <h2 className="text-xl font-medium">Basic Information</h2>

//                   <div className=" flex flex-col space-y-2">
//                     <Label htmlFor="resellerName" className="font-bold text-sm">
//                       Reseller name
//                     </Label>
//                     <input
//                       className="w-[540px] h-[30px] border p-2"
//                       id="resellerName"
//                       type="text"
//                       {...register("resellerName")}
//                       placeholder=""
//                     />
//                     {errors.resellerName && (
//                       <p className="text-red-500 text-sm">
//                         {errors.resellerName.message}
//                       </p>
//                     )}
//                     <p className="text-xs text-muted-foreground">
//                       Enter the name of your business or brand to be displayed
//                       on <br />
//                       the website.
//                       <span className="text-green-600 text-xs">
//                         Example "SwiftText Solutions"
//                       </span>
//                     </p>
//                   </div>

//                   <div className="flex flex-col space-y-2">
//                     <Label htmlFor="websiteTitle" className="font-bold text-sm">
//                       Website title
//                     </Label>
//                     <input
//                       className="w-[540px] h-[30px] border p-2"
//                       id="websiteTitle"
//                       type="text"
//                       {...register("title")}
//                     />
//                     {errors.title && (
//                       <p className="text-red-500 text-sm">
//                         {errors.title.message}
//                       </p>
//                     )}
//                     <div>
//                       <Label htmlFor="templateId">Template ID</Label>
//                       <Input
//                         id="templateId"
//                         type="number"
//                         {...register("templateId", { valueAsNumber: true })}
//                       />
//                       {errors.templateId && (
//                         <p className="text-red-500 text-sm">
//                           {errors.templateId.message}
//                         </p>
//                       )}
//                     </div>
//                     <Label htmlFor="domain" className="font-bold text-sm">
//                       Domian
//                     </Label>
//                     <input
//                       className="w-[540px] h-[30px] border p-2"
//                       id="domain"
//                       type="text"
//                       {...register("domain")}
//                     />
//                     {errors.domain && (
//                       <p className="text-red-500 text-sm">
//                         {errors.domain.message}
//                       </p>
//                     )}
//                     <p className="text-xs text-muted-foreground">
//                       The main heading displayed on the homepage of your
//                       website.
//                       <br />
//                       <span className="text-green-600 text-xs">
//                         Example "Reliable Bulk SMS Services for Every Business"
//                       </span>
//                     </p>
//                   </div>
//                 </div>

//                 {/* Contact Information */}
//                 <div className="space-y-6">
//                   <h2 className="text-xl font-semibold">Contact information</h2>

//                   <div className="grid gap-6 md:grid-cols-2">
//                     <div className="space-y-2">
//                       <Label
//                         htmlFor="supportEmail"
//                         className="font-bold text-sm"
//                       >
//                         Customer Support Email
//                       </Label>
//                       <input
//                         className="w-[300px] h-[30px] border"
//                         style={{ borderRadius: 0 }}
//                         id="supportEmail"
//                         type="email"
//                         {...register("supportMail")}
//                       />
//                       {errors.supportMail && (
//                         <p className="text-red-500 text-sm">
//                           {errors.supportMail.message}
//                         </p>
//                       )}
//                       <p className="text-sm text-muted-foreground">
//                         Email address for customer inquiries
//                       </p>
//                     </div>

//                     <div className="space-y-2">
//                       <Label
//                         htmlFor="supportPhone"
//                         className="font-bold text-sm"
//                       >
//                         Customer Support Phone Number (optional)
//                       </Label>
//                       <input
//                         style={{ borderRadius: 0 }}
//                         className="w-[300px] h-[30px] border"
//                         id="supportPhone"
//                         type="tel"
//                         {...register("supportPhoneNumber")}
//                       />
//                       {errors.supportPhoneNumber && (
//                         <p className="text-red-500 text-sm">
//                           {errors.supportPhoneNumber.message}
//                         </p>
//                       )}
//                       <p className="text-sm text-muted-foreground">
//                         Phone number for customer support calls
//                       </p>
//                     </div>
//                   </div>

//                   <div className="space-y-2">
//                     <Label
//                       htmlFor="physicalAddress"
//                       className="font-bold text-sm"
//                     >
//                       Physical Address (optional)
//                     </Label>
//                     <input
//                       id="physicalAddress"
//                       className="w-[540px] h-[30px] border p-2"
//                       {...register("physicalAddress")}
//                     />
//                     {errors.physicalAddress && (
//                       <p className="text-red-500 text-sm">
//                         {errors.physicalAddress.message}
//                       </p>
//                     )}
//                     <p className="text-sm text-muted-foreground">
//                       Include your office or store address
//                     </p>
//                   </div>
//                 </div>

//                 {/* Color Selection */}
//                 <div className="grid gap-6 md:grid-cols-2">
//                   <div className="space-y-2">
//                     <Label htmlFor="primaryColor">Primary color</Label>
//                     <div className="flex gap-2">
//                       <div className="w-10 h-8 p-1 border">
//                         <Controller
//                           name="primaryColor"
//                           control={control}
//                           render={({ field }) => (
//                             <HexColorPicker
//                               color={field.value}
//                               onChange={(color) => {
//                                 field.onChange(color);
//                                 setValue("primaryColor", color);
//                               }}
//                               style={{ width: "32px", height: "24px" }}
//                             />
//                           )}
//                         />
//                       </div>
//                       <Input
//                         id="primaryColor"
//                         {...register("primaryColor")}
//                         className="font-mono w-[300px] h-[30px] border"
//                         onChange={(e) => {
//                           const color = e.target.value;
//                           if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
//                             setValue("primaryColor", color);
//                           }
//                         }}
//                       />
//                     </div>
//                     {errors.primaryColor && (
//                       <p className="text-red-500 text-sm">
//                         {errors.primaryColor.message}
//                       </p>
//                     )}
//                     <p className="text-sm text-muted-foreground">
//                       Choose a primary color for your website theme
//                     </p>
//                   </div>

//                   <div className="space-y-2">
//                     <Label htmlFor="secondaryColor">Secondary color</Label>
//                     <div className="flex gap-2">
//                       <div className="w-10 h-8 p-1 border">
//                         <Controller
//                           name="secondaryColor"
//                           control={control}
//                           render={({ field }) => (
//                             <HexColorPicker
//                               color={field.value}
//                               onChange={(color) => {
//                                 field.onChange(color);
//                                 setValue("secondaryColor", color);
//                               }}
//                               style={{ width: "32px", height: "24px" }}
//                             />
//                           )}
//                         />
//                       </div>
//                       <Input
//                         id="secondaryColor"
//                         {...register("secondaryColor")}
//                         className="font-mono w-[300px] h-[30px] border"
//                         onChange={(e) => {
//                           const color = e.target.value;
//                           if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
//                             setValue("secondaryColor", color);
//                           }
//                         }}
//                       />
//                     </div>
//                     {errors.secondaryColor && (
//                       <p className="text-red-500 text-sm">
//                         {errors.secondaryColor.message}
//                       </p>
//                     )}
//                     <p className="text-sm text-muted-foreground">
//                       Choose a secondary color for your website theme
//                     </p>
//                   </div>
//                 </div>
//                 <div className="space-y-8">
//                   <section>
//                     <h2 className="text-lg font-medium mb-4">
//                       Website Content
//                     </h2>

//                     <div className="space-y-6">
//                       <div>
//                         <Label
//                           htmlFor="introText"
//                           className="block font-bold mb-2 text-sm"
//                         >
//                           Homepage Introduction Text
//                         </Label>
//                         <input
//                           id="introText"
//                           className="w-[540px] h-[45px] p-3 border"
//                           placeholder=""
//                           {...register("introText")}
//                         />
//                         {errors.introText && (
//                           <p className="text-red-500 text-sm">
//                             {errors.introText.message}
//                           </p>
//                         )}
//                         <p className="text-xs text-muted-foreground mt-1 items-center">
//                           A brief message or welcome note displayed on the
//                           homepage.{" "}
//                           <span className="text-green-600 text-xs">
//                             Example "Welcome to SwiftText <br />
//                             Solutions! Simplifying communication with fast,
//                             reliable, and affordable bulk SMS services <br />
//                             tailored to your business needs."
//                           </span>
//                         </p>
//                       </div>

//                       <div>
//                         <Label
//                           htmlFor="aboutUs"
//                           className="block font-bold mb-2 text-sm"
//                         >
//                           About Us Section
//                         </Label>
//                         <input
//                           id="aboutUs"
//                           className="w-[540px] h-[45px] p-3 border"
//                           placeholder=""
//                           {...register("aboutUs")}
//                         />
//                         <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
//                           Describe your business and the services you offer
//                         </p>
//                       </div>

//                       <div>
//                         <Label
//                           htmlFor="services"
//                           className="block font-bold mb-2 text-sm"
//                         >
//                           Services Offered
//                         </Label>
//                         <input
//                           id="services"
//                           className="w-[540px] h-[45px] p-3 border"
//                           placeholder=""
//                         />
//                         <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
//                           List the services or features of your bulk SMS
//                           platform
//                         </p>
//                       </div>
//                     </div>
//                   </section>

//                   <section>
//                     <h2 className="text-lg font-semibold mb-4">
//                       Footer Information
//                     </h2>

//                     <div className="space-y-6">
//                       <div>
//                         <Label
//                           htmlFor="copyright"
//                           className="block font-bold mb-2 text-sm"
//                         >
//                           Copyright Text
//                         </Label>
//                         <input
//                           type="text"
//                           id="copyright"
//                           className="w-[540px] h-[45px] p-3 border"
//                           placeholder=""
//                         />
//                         <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
//                           E.g., © 2024 [Your Business Name]. All Rights Reserved
//                         </p>
//                       </div>

//                       <div>
//                         <Label
//                           htmlFor="smLinks"
//                           className="block font-bold mb-2 text-xs"
//                         >
//                           Social Media Links
//                         </Label>
//                         <input
//                           id="smLinks"
//                           className="w-[540px] h-[45px] p-3 border"
//                           {...register("smLinks")}
//                         />
//                         {errors.smLinks && (
//                           <p className="text-red-500 text-sm">
//                             {errors.smLinks.message}
//                           </p>
//                         )}
//                         <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
//                           Add links to your business's social media pages
//                         </p>
//                       </div>
//                     </div>
//                   </section>
//                 </div>
//                 {/* <div className="space-y-8 max-w-2xl">
//                   <h1 className="text-2xl font-medium ">Additional Features</h1>

//                   <div className="space-y-4">
//                     <Label className="text-lg font-semibold font-sans">
//                       Newsletter Signup
//                     </Label>
//                     <div className="space-y-4 border p-4 w-[536px] h-[88px]">
//                       <RadioGroup
//                         defaultValue="yes"
//                         className="flex flex-row gap-4"
//                       >
//                         <div className="flex items-center space-x-2">
//                           <RadioGroupItem
//                             value="yes"
//                             id="yes"
//                             className="border-2 border-gray-300 text-green-500 focus:border-green-500 focus:ring-green-500"
//                           />
//                           <Label htmlFor="yes" className="cursor-pointer">
//                             Yes
//                           </Label>
//                         </div>
//                         <div className="flex items-center space-x-2">
//                           <RadioGroupItem
//                             value="no"
//                             id="no"
//                             className="border-2 border-gray-300 text-green-500 focus:border-green-500 focus:ring-green-500"
//                           />
//                           <Label htmlFor="no" className="cursor-pointer">
//                             No
//                           </Label>
//                         </div>
//                       </RadioGroup>

//                       <div className="flex items-center gap-2 text-xs text-muted-foreground">
//                         Would you like to include a newsletter signup form on
//                         your website?
//                       </div>
//                     </div>

//                     <div className="space-y-4 flex flex-col">
//                       <label className="text-lg font-semibold font-sans ">
//                         Additional notes
//                       </label>
//                       <textarea placeholder="" className="border w-[600px]" />
//                       <p className="text-xs text-muted-foreground">
//                         Let us know if there is anything else you'd like to
//                         include on your website.
//                       </p>
//                     </div>
//                   </div>
//                 </div> */}
//                 <div className="flex flex-col  justify-between items-center">
//                   <CardHeader>
//                     <h2 className="text-xl font-medium">Upload Company Logo</h2>
//                   </CardHeader>
//                   <CardContent>
//                     <div
//                       className="border-2 border-dashed rounded-lg p-8 text-center  w-[300px] h-[190px]"
//                       onDragOver={(e) => e.preventDefault()}
//                       onDrop={handleFileDrop}
//                     >
//                       <div className="flex justify-center">
//                         {/* <Upload className="h-10 w-10 text-muted-foreground" /> */}
//                         <CloudUpload className="h-10 w-10 text-muted-foreground" />
//                       </div>
//                       <div className="">
//                         <p className="text-sm">Drag & drop files or</p>
//                         <label
//                           htmlFor="file-upload"
//                           className="hover:underline cursor-pointer text-sm text-[#118959]"
//                         >
//                           Browse
//                         </label>
//                         <p className="text-xs text-[#787878]">
//                           Upload a high-quality image in 200x200 pixels
//                         </p>
//                         <p className="text-xs text-[#787878]">
//                           {" "}
//                           for your website logo. PNG format recommended.
//                         </p>
//                         <input
//                           id="file-upload"
//                           type="file"
//                           className="hidden"
//                           accept="image/*"
//                           onChange={handleFileSelect}
//                         />
//                       </div>
//                     </div>
//                     {file && (
//                       <div>
//                         <h3 className="mt-4 text-center">Status</h3>

//                         <div className="mt-5 ml-9 flex items-center justify-between">
//                           <div className="w-[250px] border border-gray-300 rounded-lg p-4">
//                             <div className="flex justify-between items-center">
//                               <span className="text-sm font-medium">
//                                 {file.name}
//                               </span>
//                               <div
//                                 className="flex items-center justify-center rounded-full bg-red-500 p-1 cursor-pointer"
//                                 onClick={() => setFile(null)} // Add the delete functionality
//                               >
//                                 <Trash className="h-5 w-5 text-white" />
//                               </div>
//                             </div>
//                             <Progress
//                               value={progress}
//                               className="h-2 w-[220px] bg-green-500 my-2"
//                             />
//                             <div className="mt-1">
//                               <span className="text-sm text-muted-foreground">
//                                 {(file.size / 1024 / 1024).toFixed(2)} MB
//                               </span>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                     {error && (
//                       <Alert variant="destructive">
//                         <AlertTitle>Error</AlertTitle>
//                         <AlertDescription>{error}</AlertDescription>
//                       </Alert>
//                     )}

//                     {success && (
//                       <Alert>
//                         <AlertTitle>Success</AlertTitle>
//                         <AlertDescription>
//                           Template published successfully!
//                         </AlertDescription>
//                       </Alert>
//                     )}
//                   </CardContent>
//                 </div>
//                 <div className="flex justify-between gap-4 pt-4">
//                   {/* <Button className=" w-[170px] h-[44px] rounded-none bg-white border text-black">
//                     Back
//                   </Button> */}
//                   <Button
//                     className="bg-emerald-600 hover:bg-emerald-700 rounded-none"
//                     type="submit"
//                     disabled={isLoading}
//                   >
//                     {isLoading ? (
//                       <>
//                         <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                         Publishing...
//                       </>
//                     ) : (
//                       "Publish Template"
//                     )}
//                   </Button>
//                 </div>

//                 <p className="text-sm text-muted-foreground text-center">
//                   Our team will use the provided information to configure your
//                   website. You will be notified once it's ready for review.
//                 </p>
//               </form>
//             </CardContent>
//           </Card>
//         </ScrollArea>
//       </div>
//     </div>
//   );
// }
