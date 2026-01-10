// "use client";

// import { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import Image from "next/image";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { ChevronDown, ChevronUp } from "lucide-react";
// import { toast } from "sonner";
// import avatar from "@/components/assets/images/avataaars.svg";
// import TopupComponent from "@/components/user-management/topup";
// import AdminActions from "@/components/user-management/admin-action";
// import { useUsers } from "@/store";
// import { useUserManagement } from "@/store";

// export default function UserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
//   const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);
//   const router = useRouter();

//   const {
//     error,
//     fetchUserById,
//     updateUserStatus,
//     deleteUser,
//     resetUserPassword
//   } = useUserManagement();

//   const { selectedUser, isLoading } = useUsers();

//   const [isAdditionalInfoExpanded, setIsAdditionalInfoExpanded] = useState(true);
//   const [isEditingBasic, setIsEditingBasic] = useState(false);
//   const [isEditingAdditional, setIsEditingAdditional] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);

//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "",
//     userName: "",
//     userEmail: "",
//     userId: "",
//     contact: "",
//     role: "user" as "admin" | "user" | "moderator",
//     companyName: "",
//     website: "",
//     companyAddress: "",
//     status: "inactive" as "active" | "inactive",
//   });

//   // Resolve the params promise
//   useEffect(() => {
//     params.then(resolved => {
//       setResolvedParams(resolved);
//     }).catch(err => {
//       console.error("Failed to resolve params:", err);
//       toast.error("Failed to load page parameters");
//     });
//   }, [params]);

//   // Fetch user data when params are resolved
//   useEffect(() => {
//     if (resolvedParams) {
//       const fetchInitialUser = async () => {
//         try {
//           await fetchUserById(resolvedParams.id);
//         } catch (err) {
//           console.error("Error fetching user:", err);
//           toast.error("Failed to load user data");
//         }
//       };

//       fetchInitialUser();
//     }
//   }, [fetchUserById, resolvedParams]);

//   // Sync form data when selectedUser changes
//   useEffect(() => {
//     if (selectedUser) {
//       setFormData({
//         firstName: selectedUser.first_name || "",
//         lastName: selectedUser.last_name || "",
//         userName: selectedUser.username || "",
//         userEmail: selectedUser.email || "",
//         userId: selectedUser.id || "",
//         contact: selectedUser.phone_number || "",
//         role: "user",
//         companyName: selectedUser.business?.name || "",
//         website: "",
//         companyAddress: selectedUser.business?.address || "",
//         status: selectedUser.status === "Active" ? "active" : "inactive",
//       });
//     }
//   }, [selectedUser]);

//   const handleInputChange = (field: string, value: string) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: value,
//     }));
//   };

//   const handleApplyChanges = async () => {
//     setIsSaving(true);
//     try {
//       console.log("Applying changes:", formData);
//       toast.success("Changes applied successfully");
//     } catch (error) {
//       console.error("Failed to apply changes:", error);
//       toast.error("Failed to apply changes");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleSaveChanges = async () => {
//     setIsSaving(true);
//     try {
//       console.log("Saving changes:", formData);
//       toast.success("Changes saved successfully");
//     } catch (error) {
//       console.error("Failed to save changes:", error);
//       toast.error("Failed to save changes");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   const handleStatusChange = async (status: string) => {
//     if (!resolvedParams) return;
    
//     try {
//       const statusMap = {
//         active: "Active" as const,
//         inactive: "Inactive" as const,
//       };

//       await updateUserStatus(resolvedParams.id, statusMap[status as keyof typeof statusMap]);
//       setFormData((prev) => ({ ...prev, status: status as "active" | "inactive" }));
//       toast.success(`Status updated to ${status}`);
//     } catch (error) {
//       console.error("Failed to update status:", error);
//       toast.error("Failed to update status");
//     }
//   };

//   const handlePasswordReset = async () => {
//     if (!resolvedParams) return;
    
//     try {
//       toast.info(`Are you sure you want to reset the password for ${formData.firstName} ${formData.lastName}? An email will be sent to ${formData.userEmail}.`);
//       const result = await resetUserPassword(resolvedParams.id);
//       toast.success(result.message || "Password reset instructions sent", {
//         description: `An email has been sent to ${formData.userEmail}.`,
//         duration: 5000,
//       });
//     } catch (error: any) {
//       console.error("Failed to reset password:", error);
//       toast.error(error.message || "Failed to send password reset instructions", {
//         description: "Please try again later or contact support.",
//         duration: 5000,
//       });
//     }
//   };

//   const handleAccountDelete = async () => {
//     if (!resolvedParams) return;
    
//     try {
//       const response = await deleteUser(resolvedParams.id);
//       if (response.status === "success") {
//         toast.success("Account deleted successfully");
//         router.push("/user-management");
//       }
//     } catch (error: any) {
//       console.error("Failed to delete account:", error);
//       toast.error(error.message || "Failed to delete account");
//     }
//   };

//   if (!resolvedParams) {
//     return (
//       <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
//         <div className="text-center">Loading page...</div>
//       </div>
//     );
//   }

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
//         <div className="text-center">Loading user data...</div>
//       </div>
//     );
//   }

//   if (error && !selectedUser) {
//     return (
//       <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
//         <div className="text-center text-red-600">{error}</div>
//       </div>
//     );
//   }

//   if (!selectedUser) {
//     return (
//       <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
//         <div className="text-center">User not found</div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 p-6">
//       <div className="flex items-center gap-3 ml-5">
//         <Image
//           src={avatar || "/placeholder.svg"}
//           alt={`${formData.firstName} ${formData.lastName}`}
//           width={64}
//           height={64}
//           className="rounded-full"
//         />
//         <div className="text-xl">
//           <h1 className="font-semibold">{formData.firstName} {formData.lastName}</h1>
//           <p className="text-sm text-gray-600">{formData.userEmail}</p>
//         </div>
//       </div>

//       <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm mt-7">
//         <Tabs defaultValue="user-details" className="w-full">
//           <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-t-lg">
//             <TabsTrigger value="user-details" className="text-sm">User Details</TabsTrigger>
//             <TabsTrigger value="top-up" className="text-sm">Top Up</TabsTrigger>
//             <TabsTrigger value="admin-actions" className="text-sm">Admin Actions</TabsTrigger>
//           </TabsList>

//           {/* User Details Tab */}
//           <TabsContent value="user-details" className="p-6 space-y-6">
//             {/* Basic Information */}
//             <div className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div className="space-y-2">
//                   <Label htmlFor="firstName">First name:</Label>
//                   <Input id="firstName" value={formData.firstName} onChange={(e) => handleInputChange("firstName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
//                 </div>
//                 <div className="space-y-2">
//                   <Label htmlFor="lastName">Last name:</Label>
//                   <Input id="lastName" value={formData.lastName} onChange={(e) => handleInputChange("lastName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="userName">User name:</Label>
//                 <Input id="userName" value={formData.userName} onChange={(e) => handleInputChange("userName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="userEmail">User email:</Label>
//                 <Input id="userEmail" type="email" value={formData.userEmail} onChange={(e) => handleInputChange("userEmail", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="userId">User ID:</Label>
//                 <Input id="userId" value={formData.userId} className="bg-gray-100 border-0" disabled />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="contact">Contact:</Label>
//                 <Input id="contact" value={formData.contact} onChange={(e) => handleInputChange("contact", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="role">Role:</Label>
//                 <Select value={formData.role} onValueChange={(value) => handleInputChange("role", value)} disabled={!isEditingBasic}>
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

//               <Button variant="link" onClick={() => setIsEditingBasic(!isEditingBasic)} disabled={isSaving}>
//                 {isEditingBasic ? "Cancel editing" : "Edit fields"}
//               </Button>
//             </div>

//             {/* Additional Information */}
//             <div className="border-t pt-6">
//               <button onClick={() => setIsAdditionalInfoExpanded(!isAdditionalInfoExpanded)} className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4">
//                 Additional Information {isAdditionalInfoExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
//               </button>

//               {isAdditionalInfoExpanded && (
//                 <div className="space-y-4">
//                   <div className="space-y-2">
//                     <Label htmlFor="companyName">Company name:</Label>
//                     <Input id="companyName" value={formData.companyName} onChange={(e) => handleInputChange("companyName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingAdditional} />
//                   </div>
//                   <div className="space-y-2">
//                     <Label htmlFor="website">Website:</Label>
//                     <Input id="website" value={formData.website} onChange={(e) => handleInputChange("website", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingAdditional} />
//                   </div>
//                   <div className="space-y-2">
//                     <Label htmlFor="companyAddress">Company address:</Label>
//                     <Input id="companyAddress" value={formData.companyAddress} onChange={(e) => handleInputChange("companyAddress", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingAdditional} />
//                   </div>

//                   <Button variant="link" onClick={() => setIsEditingAdditional(!isEditingAdditional)} disabled={isSaving}>
//                     {isEditingAdditional ? "Cancel editing" : "Edit fields"}
//                   </Button>
//                 </div>
//               )}
//             </div>

//             {/* Action Buttons */}
//             <div className="flex justify-end gap-3 pt-6 border-t">
//               <Button variant="outline" onClick={handleApplyChanges} disabled={isSaving}>
//                 {isSaving ? "Applying..." : "Apply changes"}
//               </Button>
//               <Button onClick={handleSaveChanges} className="px-6 bg-purple-600 hover:bg-purple-700" disabled={isSaving}>
//                 {isSaving ? "Saving..." : "Save changes"}
//               </Button>
//             </div>
//           </TabsContent>

//           {/* Top Up Tab */}
//           <TabsContent value="top-up" className="p-6">
//             <TopupComponent
//               userName={`${formData.firstName} ${formData.lastName}`}
//               onCancel={() => console.log("Topup cancelled")}
//               onContinue={(data) => console.log("Topup data:", data)}
//             />
//           </TabsContent>

//           {/* Admin Actions Tab */}
//           <TabsContent value="admin-actions" className="p-6">
//             <AdminActions
//               userId={resolvedParams.id}
//               currentStatus={formData.status}
//               onStatusChange={handleStatusChange}
//               onPasswordReset={handlePasswordReset}
//               onAccountDelete={handleAccountDelete}
//             />
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   );
// }

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import avatar from "@/components/assets/images/avataaars.svg";
import TopupComponent from "@/components/user-management/topup";
import AdminActions from "@/components/user-management/admin-action";
import { useUsers } from "@/store";
import { useUserManagement } from "@/store";

export default function UserDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const [resolvedParams, setResolvedParams] = useState<{ id: string } | null>(null);
  const router = useRouter();

  const {
    error,
    fetchUserById,
    updateUserStatus,
    deleteUser,
    resetUserPassword
  } = useUserManagement();

  const { selectedUser, isLoading } = useUsers();

  const [isAdditionalInfoExpanded, setIsAdditionalInfoExpanded] = useState(true);
  const [isEditingBasic, setIsEditingBasic] = useState(false);
  const [isEditingAdditional, setIsEditingAdditional] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    userName: "",
    userEmail: "",
    userId: "",
    contact: "",
    role: "user" as "admin" | "user" | "moderator",
    companyName: "",
    website: "",
    companyAddress: "",
    status: "inactive" as "active" | "inactive",
  });

  // Resolve the params promise
  useEffect(() => {
    params.then(resolved => {
      setResolvedParams(resolved);
    }).catch(err => {
      console.error("Failed to resolve params:", err);
      toast.error("Failed to load page parameters");
    });
  }, [params]);

  // Fetch user data when params are resolved
  useEffect(() => {
    if (resolvedParams) {
      const fetchInitialUser = async () => {
        try {
          await fetchUserById(resolvedParams.id);
        } catch (err) {
          console.error("Error fetching user:", err);
          toast.error("Failed to load user data");
        }
      };

      fetchInitialUser();
    }
  }, [fetchUserById, resolvedParams]);

  // Sync form data when selectedUser changes
  useEffect(() => {
    if (selectedUser) {
      setFormData({
        firstName: selectedUser.first_name || "",
        lastName: selectedUser.last_name || "",
        userName: selectedUser.username || "",
        userEmail: selectedUser.email || "",
        userId: selectedUser.id || "",
        contact: selectedUser.phone_number || "",
        role: "user",
        companyName: selectedUser.business?.name || "",
        website: "",
        companyAddress: selectedUser.business?.address || "",
        status: selectedUser.status === "Active" ? "active" : "inactive",
      });
    }
  }, [selectedUser]);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleApplyChanges = async () => {
    setIsSaving(true);
    try {
      console.log("Applying changes:", formData);
      toast.success("Changes applied successfully");
    } catch (error) {
      console.error("Failed to apply changes:", error);
      toast.error("Failed to apply changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      console.log("Saving changes:", formData);
      toast.success("Changes saved successfully");
    } catch (error) {
      console.error("Failed to save changes:", error);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    if (!resolvedParams) return;
    
    try {
      const statusMap = {
        active: "Active" as const,
        inactive: "Inactive" as const,
      };

      await updateUserStatus(resolvedParams.id, statusMap[status as keyof typeof statusMap]);
      setFormData((prev) => ({ ...prev, status: status as "active" | "inactive" }));
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update status");
    }
  };

  const handlePasswordReset = async () => {
    if (!resolvedParams) return;
    
    try {
      toast.info(`Are you sure you want to reset the password for ${formData.firstName} ${formData.lastName}? An email will be sent to ${formData.userEmail}.`);
      const result = await resetUserPassword(resolvedParams.id);
      toast.success(result.message || "Password reset instructions sent", {
        description: `An email has been sent to ${formData.userEmail}.`,
        duration: 5000,
      });
    } catch (error: any) {
      console.error("Failed to reset password:", error);
      toast.error(error.message || "Failed to send password reset instructions", {
        description: "Please try again later or contact support.",
        duration: 5000,
      });
    }
  };

  const handleAccountDelete = async () => {
    if (!resolvedParams) return;
    
    try {
      await deleteUser(resolvedParams.id);
      // Since the function completed without throwing, deletion was successful
      toast.success("Account deleted successfully");
      router.push("/user-management");
    } catch (error: any) {
      console.error("Failed to delete account:", error);
      toast.error(error.message || "Failed to delete account");
    }
  };

  if (!resolvedParams) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">Loading page...</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">Loading user data...</div>
      </div>
    );
  }

  if (error && !selectedUser) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!selectedUser) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">User not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex items-center gap-3 ml-5">
        <Image
          src={avatar || "/placeholder.svg"}
          alt={`${formData.firstName} ${formData.lastName}`}
          width={64}
          height={64}
          className="rounded-full"
        />
        <div className="text-xl">
          <h1 className="font-semibold">{formData.firstName} {formData.lastName}</h1>
          <p className="text-sm text-gray-600">{formData.userEmail}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm mt-7">
        <Tabs defaultValue="user-details" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gray-100 p-1 rounded-t-lg">
            <TabsTrigger value="user-details" className="text-sm">User Details</TabsTrigger>
            <TabsTrigger value="top-up" className="text-sm">Top Up</TabsTrigger>
            <TabsTrigger value="admin-actions" className="text-sm">Admin Actions</TabsTrigger>
          </TabsList>

          {/* User Details Tab */}
          <TabsContent value="user-details" className="p-6 space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name:</Label>
                  <Input id="firstName" value={formData.firstName} onChange={(e) => handleInputChange("firstName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name:</Label>
                  <Input id="lastName" value={formData.lastName} onChange={(e) => handleInputChange("lastName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="userName">User name:</Label>
                <Input id="userName" value={formData.userName} onChange={(e) => handleInputChange("userName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userEmail">User email:</Label>
                <Input id="userEmail" type="email" value={formData.userEmail} onChange={(e) => handleInputChange("userEmail", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="userId">User ID:</Label>
                <Input id="userId" value={formData.userId} className="bg-gray-100 border-0" disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact">Contact:</Label>
                <Input id="contact" value={formData.contact} onChange={(e) => handleInputChange("contact", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingBasic} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role:</Label>
                <Select value={formData.role} onValueChange={(value) => handleInputChange("role", value)} disabled={!isEditingBasic}>
                  <SelectTrigger className="bg-gray-100 border-0">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button variant="link" onClick={() => setIsEditingBasic(!isEditingBasic)} disabled={isSaving}>
                {isEditingBasic ? "Cancel editing" : "Edit fields"}
              </Button>
            </div>

            {/* Additional Information */}
            <div className="border-t pt-6">
              <button onClick={() => setIsAdditionalInfoExpanded(!isAdditionalInfoExpanded)} className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-4">
                Additional Information {isAdditionalInfoExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {isAdditionalInfoExpanded && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company name:</Label>
                    <Input id="companyName" value={formData.companyName} onChange={(e) => handleInputChange("companyName", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingAdditional} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website:</Label>
                    <Input id="website" value={formData.website} onChange={(e) => handleInputChange("website", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingAdditional} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="companyAddress">Company address:</Label>
                    <Input id="companyAddress" value={formData.companyAddress} onChange={(e) => handleInputChange("companyAddress", e.target.value)} className="bg-gray-100 border-0" disabled={!isEditingAdditional} />
                  </div>

                  <Button variant="link" onClick={() => setIsEditingAdditional(!isEditingAdditional)} disabled={isSaving}>
                    {isEditingAdditional ? "Cancel editing" : "Edit fields"}
                  </Button>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-6 border-t">
              <Button variant="outline" onClick={handleApplyChanges} disabled={isSaving}>
                {isSaving ? "Applying..." : "Apply changes"}
              </Button>
              <Button onClick={handleSaveChanges} className="px-6 bg-purple-600 hover:bg-purple-700" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </TabsContent>

          {/* Top Up Tab */}
          <TabsContent value="top-up" className="p-6">
            <TopupComponent
              userName={`${formData.firstName} ${formData.lastName}`}
              onCancel={() => console.log("Topup cancelled")}
              onContinue={(data) => console.log("Topup data:", data)}
            />
          </TabsContent>

          {/* Admin Actions Tab */}
          <TabsContent value="admin-actions" className="p-6">
            <AdminActions
              userId={resolvedParams.id}
              currentStatus={formData.status}
              onStatusChange={handleStatusChange}
              onPasswordReset={handlePasswordReset}
              onAccountDelete={handleAccountDelete}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}