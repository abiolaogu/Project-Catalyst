"use client"
import { GalleryVerticalEnd } from "lucide-react";
import gradient from "../components/assets/images/gradient-stitch.webp";

import { LoginForm } from "@/components/auth/login-from";
import Image from "next/image";
import { useAuthFlow } from "@/hooks/use-brivas-admin";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function LoginPage() {
  const { isAuthenticated } = useAuthFlow();
  const router = useRouter();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, router]);
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <a href="#" className="flex items-center gap-2 font-medium">
            <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
              <GalleryVerticalEnd className="size-4" />
            </div>
            Brivas Admin.
          </a>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          src={gradient}
          alt="Image"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}




// "use client";

// import { users } from "@/components/userdata";
// import { notFound } from "next/navigation";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import avatar from "@/components/assets/images/avataaars.svg";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { useState } from "react";
// import Image from "next/image";
// import TopupComponent from "@/components/user-management/topup";
// import Admin from "@/components/user-management/admin-action";
// import AdminActions from "@/components/user-management/admin-action";

// type Props = {
//   params: {
//     id: string;
//   };
// };

// export default function UserDetailsPage({ params }: Props) {
//   const user = users.find((u) => u.id === params.id);
//   const [isAdditionalInfoExpanded, setIsAdditionalInfoExpanded] =
//     useState(true);
//   const [isEditingBasic, setIsEditingBasic] = useState(false);
//   const [isEditingAdditional, setIsEditingAdditional] = useState(false);

//   // Form state
//   const [formData, setFormData] = useState({
//     firstName: user?.firstName || "Bridget",
//     lastName: user?.lastName || "Alex",
//     userName: user?.userName || "Sample LTD",
//     userEmail: user?.email || "Sample.mail@test.com",
//     userId: user?.id || "ghjkalardb",
//     contact: user?.contact || "+234000000000",
//     role: user?.role || "",
//     companyName: user?.companyName || "Sample",
//     website: user?.website || "Sample",
//     companyAddress: user?.companyAddress || "Sample LTD",
//   });

//   if (!user) return notFound();

//   const handleInputChange = (field: string, value: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   };

//   const handleApplyChanges = () => {
//     console.log("Applying changes:", formData);
//     // Add your apply changes logic here
//   };

//   const handleSaveChanges = () => {
//     console.log("Saving changes:", formData);
//     // Add your save changes logic here
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-6">
//       <div className="flex items-center gap-3 ml-5">
//         <div>
//           <Image
//             src={avatar || "/placeholder.svg"}
//             alt={user.name}
//             width={64}
//             height={64}
//             className="rounded-full"
//           />
//         </div>
//         <div className="text-xl">
//           <h1 className="font-semibold">{user.name}</h1>
//           {/* <p className="text-green-500 bg-white rounded-full text-sm">{statusLabel}</p> */}
//         </div>
//       </div>
//       <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm mt-7">
//         <Tabs defaultValue="user-details" className="w-full">
//           <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-t-lg">
//             <TabsTrigger value="user-details" className="text-sm">
//               User Details
//             </TabsTrigger>
//             <TabsTrigger value="top-up" className="text-sm">
//               Top Up
//             </TabsTrigger>
//             <TabsTrigger value="admin-actions" className="text-sm">
//               Admin Actions
//             </TabsTrigger>
//           </TabsList>

//           <TabsContent value="user-details" className="p-6 space-y-6">
//             {/* Basic Information Section */}
//             <div className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label
//                     htmlFor="firstName"
//                     className="text-sm font-medium text-gray-700"
//                   >
//                     First name: <span className="text-red-500">*</span>
//                   </Label>
//                   <Input
//                     id="firstName"
//                     value={formData.firstName}
//                     onChange={(e) =>
//                       handleInputChange("firstName", e.target.value)
//                     }
//                     className="bg-gray-100 border-0"
//                     disabled={!isEditingBasic}
//                   />
//                 </div>

//                 <div className="space-y-2">
//                   <Label
//                     htmlFor="lastName"
//                     className="text-sm font-medium text-gray-700"
//                   >
//                     Last name: <span className="text-red-500">*</span>
//                   </Label>
//                   <Input
//                     id="lastName"
//                     value={formData.lastName}
//                     onChange={(e) =>
//                       handleInputChange("lastName", e.target.value)
//                     }
//                     className="bg-gray-100 border-0"
//                     disabled={!isEditingBasic}
//                   />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <Label
//                   htmlFor="userName"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   User name: <span className="text-red-500">*</span>
//                 </Label>
//                 <Input
//                   id="userName"
//                   value={formData.userName}
//                   onChange={(e) =>
//                     handleInputChange("userName", e.target.value)
//                   }
//                   className="bg-gray-100 border-0"
//                   disabled={!isEditingBasic}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label
//                   htmlFor="userEmail"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   User email: <span className="text-red-500">*</span>
//                 </Label>
//                 <Input
//                   id="userEmail"
//                   type="email"
//                   value={formData.userEmail}
//                   onChange={(e) =>
//                     handleInputChange("userEmail", e.target.value)
//                   }
//                   className="bg-gray-100 border-0"
//                   disabled={!isEditingBasic}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label
//                   htmlFor="userId"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   User ID: <span className="text-red-500">*</span>
//                 </Label>
//                 <Input
//                   id="userId"
//                   value={formData.userId}
//                   onChange={(e) => handleInputChange("userId", e.target.value)}
//                   className="bg-gray-100 border-0"
//                   disabled={!isEditingBasic}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label
//                   htmlFor="contact"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   Contact: <span className="text-red-500">*</span>
//                 </Label>
//                 <Input
//                   id="contact"
//                   value={formData.contact}
//                   onChange={(e) => handleInputChange("contact", e.target.value)}
//                   className="bg-gray-100 border-0"
//                   disabled={!isEditingBasic}
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label
//                   htmlFor="role"
//                   className="text-sm font-medium text-gray-700"
//                 >
//                   Role: <span className="text-red-500">*</span>
//                 </Label>
//                 <Select
//                   value={formData.role}
//                   onValueChange={(value) => handleInputChange("role", value)}
//                   disabled={!isEditingBasic}
//                 >
//                   <SelectTrigger className="bg-gray-100 border-0">
//                     <SelectValue placeholder="Select role" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="admin">Admin</SelectItem>
//                     <SelectItem value="user">User</SelectItem>
//                     <SelectItem value="moderator">Moderator</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               <Button
//                 variant="link"
//                 className="text-blue-600 p-0 h-auto font-normal"
//                 onClick={() => setIsEditingBasic(!isEditingBasic)}
//               >
//                 {isEditingBasic ? "Cancel editing" : "Edit fields"}
//               </Button>
//             </div>

//             {/* Additional Information Section */}
//             <div className="border-t pt-6">
//               <button
//                 onClick={() =>
//                   setIsAdditionalInfoExpanded(!isAdditionalInfoExpanded)
//                 }
//                 className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4 hover:text-gray-900 transition-colors"
//               >
//                 Additional Information
//                 {isAdditionalInfoExpanded ? (
//                   <ChevronUp className="w-4 h-4" />
//                 ) : (
//                   <ChevronDown className="w-4 h-4" />
//                 )}
//               </button>

//               {isAdditionalInfoExpanded && (
//                 <div className="space-y-4">
//                   <div className="space-y-2">
//                     <Label
//                       htmlFor="companyName"
//                       className="text-sm font-medium text-gray-700"
//                     >
//                       Company name:
//                     </Label>
//                     <Input
//                       id="companyName"
//                       value={formData.companyName}
//                       onChange={(e) =>
//                         handleInputChange("companyName", e.target.value)
//                       }
//                       className="bg-gray-100 border-0"
//                       disabled={!isEditingAdditional}
//                     />
//                   </div>

//                   <div className="space-y-2">
//                     <Label
//                       htmlFor="website"
//                       className="text-sm font-medium text-gray-700"
//                     >
//                       Website:
//                     </Label>
//                     <Input
//                       id="website"
//                       value={formData.website}
//                       onChange={(e) =>
//                         handleInputChange("website", e.target.value)
//                       }
//                       className="bg-gray-100 border-0"
//                       disabled={!isEditingAdditional}
//                     />
//                   </div>

//                   <div className="space-y-2">
//                     <Label
//                       htmlFor="companyAddress"
//                       className="text-sm font-medium text-gray-700"
//                     >
//                       Company address:
//                     </Label>
//                     <Input
//                       id="companyAddress"
//                       value={formData.companyAddress}
//                       onChange={(e) =>
//                         handleInputChange("companyAddress", e.target.value)
//                       }
//                       className="bg-gray-100 border-0"
//                       disabled={!isEditingAdditional}
//                     />
//                   </div>

//                   <Button
//                     variant="link"
//                     className="text-blue-600 p-0 h-auto font-normal"
//                     onClick={() => setIsEditingAdditional(!isEditingAdditional)}
//                   >
//                     {isEditingAdditional ? "Cancel editing" : "Edit fields"}
//                   </Button>
//                 </div>
//               )}
//             </div>

//             {/* Action Buttons */}
//             <div className="flex justify-end gap-3 pt-6 border-t">
//               <Button
//                 variant="outline"
//                 onClick={handleApplyChanges}
//                 className="px-6 bg-transparent"
//               >
//                 Apply changes
//               </Button>
//               <Button
//                 onClick={handleSaveChanges}
//                 className="px-6 bg-purple-600 hover:bg-purple-700"
//               >
//                 Save changes
//               </Button>
//             </div>
//           </TabsContent>

//           <TabsContent value="top-up" className="p-6">
//             <TopupComponent
//               userName={`${formData.firstName} ${formData.lastName}`}
//               onCancel={() => console.log("Topup cancelled")}
//               onContinue={(data) => console.log("Topup data:", data)}
//             />
//           </TabsContent>

//           <TabsContent value="admin-actions" className="p-6">
//             <AdminActions
//               userId={user.id}
//               currentStatus={user.status === "active" ? "active" : "inactive"}
//               onStatusChange={(status) =>
//                 console.log("Status changed to:", status)
//               }
//               onPasswordReset={() =>
//                 console.log("Password reset for user:", user.id)
//               }
//               onAccountDelete={() =>
//                 console.log("Account deleted for user:", user.id)
//               }
//             />
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   );
// }