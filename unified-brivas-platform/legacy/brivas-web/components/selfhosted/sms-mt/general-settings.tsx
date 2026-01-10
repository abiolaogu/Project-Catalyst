"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Upload,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import Addserviceimage from "@/components/assests/sms-addservices-img.svg";
import Image from "next/image";
import { useServiceStore, type Smsservice } from "@/store/selfHosted";
import { toast } from "react-hot-toast"; // Assuming you're using react-hot-toast

const formSchema = z.object({
  serviceName: z.string().min(2, { message: "Must be minimum 2 letters" }),
  serviceId: z.string().min(1, { message: "Service ID is required" }),
  serviceCode: z.string().min(1, { message: "Service code is required" }),
  operator: z.string().min(1, { message: "Operator is required" }),
  hostingType: z.string().min(1, { message: "Hosting type is required" }),
  serviceType: z.string().min(1, { message: "Service type is required" }),
  pricePoint: z.coerce.number().min(1,{ message: "Service type is required" }),
  smsCallbackUrl: z.string().url({ message: "Must be a URL" }),
  // smsCallbackUrl: z
  //   .string()
  //   .url({ message: "Must be a URL" })
  //   .optional()
  //   .or(z.literal("")),
  // ussdCallbackUrl: z
  //   .string()
  //   .url({ message: "Must be a URL" })
  //   .optional()
  //   .or(z.literal("")),
  subscriptionCallbackUrl: z.string().url({ message: "Must be a URL" }),
  unsubscriptionCallbackUrl: z.string().url({ message: "Must be a URL" }),
  contentDeliveryCallbackUrl: z.string().url({ message: "Must be a URL" }),
});

type FormValues = z.infer<typeof formSchema>;

const GeneralSettings = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  const [serviceToDelete, setServiceToDelete] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Function to open the delete dialog
  const handleDeleteService = (id: number) => {
    setServiceToDelete(id);
    setDeleteDialogOpen(true);
  };
  // Function to confirm and perform deletion
  const confirmDelete = async () => {
    if (serviceToDelete === null) return

    try {
      await deleteSmsService(serviceToDelete)
      toast.success("Service deleted successfully")
    } catch (error) {
      toast.error("Failed to delete service")
    } finally {
      setDeleteDialogOpen(false)
      setServiceToDelete(null)
    }
  }

  const {
    smsServices,
    isLoading,
    smserror,
    currentPage,
    totalPages,
    itemsPerPage,
    fetchSmsServices,
    createSmsService,
    updateSmsService,
    deleteSmsService,
    setCurrentPage,
  } = useServiceStore();

  // Initialize the form with React Hook Form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      serviceName: "",
      serviceId: "",
      serviceCode: "",
      operator: "",
      hostingType: "",
      serviceType: "",
      pricePoint: 1,
      smsCallbackUrl: "",
      // ussdCallbackUrl: "",
      subscriptionCallbackUrl: "",
      unsubscriptionCallbackUrl: "",
      contentDeliveryCallbackUrl: "",
    },
  });

  // Fetch services on component mount
  useEffect(() => {
    fetchSmsServices();
  }, [fetchSmsServices]);

  // Reset form when opening modal for a new service
  const handleOpenModal = () => {
    form.reset({
      serviceName: "",
      serviceId: "",
      serviceCode: "",
      operator: "",
      hostingType: "",
      serviceType: "",
      pricePoint: 1,
      smsCallbackUrl: "",
      // ussdCallbackUrl: "",
      subscriptionCallbackUrl: "",
      unsubscriptionCallbackUrl: "",
      contentDeliveryCallbackUrl: "",
    });
    setEditingServiceId(null);
    setIsModalOpen(true);
  };

  // Set form values when editing a service
  const handleEditService = (service: Smsservice) => {
    form.reset({
      serviceName: service.serviceName,
      serviceId: service.serviceId,
      serviceCode: service.serviceCode,
      operator: service.operator,
      hostingType: service.hostingType,
      serviceType: service.serviceType,
      pricePoint: service.pricePoint,
      smsCallbackUrl: service.smsCallbackUrl || "",
      // ussdCallbackUrl: service.ussdCallbackUrl || "",
      subscriptionCallbackUrl: service.subscriptionCallbackUrl,
      unsubscriptionCallbackUrl: service.unsubscriptionCallbackUrl,
      contentDeliveryCallbackUrl: service.contentDeliveryCallbackUrl,
    });
    setEditingServiceId(service.id);
    setIsModalOpen(true);
  };

  // const handleDeleteService = async (id: number) => {
  //   if (window.confirm("Are you sure you want to delete this service?")) {
  //     try {
  //       await deleteSmsService(id);
  //       toast.success("Service deleted successfully");
  //     } catch (error) {
  //       toast.error("Failed to delete service");
  //     }
  //   }
  // };

  // Form submission handler
  const onSubmit = async (data: FormValues) => {
    try {
      if (editingServiceId) {
        console.log("Updating service:", editingServiceId, data);
        await updateSmsService(data);
        // toast.success("Service updated successfully")
      } else {
        console.log("Creating new service:", data);
        await createSmsService(data);
        toast.success("Service created successfully");
      }

      // Close modal and reset form
      setIsModalOpen(false);
      form.reset();
      setEditingServiceId(null);

      // Explicitly fetch services again to ensure UI is updated
      // This is redundant since createService already calls fetchServices,
      // but it's a safeguard to ensure the UI is always up to date
      await fetchSmsServices();
    } catch (err) {
      toast.error("Error saving service");
      console.error("Error submitting form:", err);
    }
  };

  // Calculate pagination
  const paginatedServices = smsServices.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages are less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Always show first page
      pageNumbers.push(1);

      // Calculate start and end of middle pages
      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Adjust if we're near the beginning
      if (currentPage <= 3) {
        endPage = 4;
      }

      // Adjust if we're near the end
      if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
      }

      // Add ellipsis if needed before middle pages
      if (startPage > 2) {
        pageNumbers.push("...");
      }

      // Add middle pages
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      // Add ellipsis if needed after middle pages
      if (endPage < totalPages - 1) {
        pageNumbers.push("...");
      }

      // Always show last page
      pageNumbers.push(totalPages);
    }

    return pageNumbers;
  };

  // Add a useEffect to log services when they change
  // useEffect(() => {
  //   // console.log("Current services in component:", smsServices)
  // }, [smsServices])

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto pt-8 px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-xl font-medium text-gray-900 mb-1">
            SMS MT Setup
          </h1>
          <p className="text-sm text-gray-500">
            Set up key parameters to ensure secure verification, and access our
            comprehensive API documentation for quick implementation
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 mb-12">
          {/* <button className="flex items-center justify-center gap-2 px-4 py-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 text-sm">
            <Upload className="w-4 h-4" />
            Upload CSV to auto fill form
          </button>
          <Button
            onClick={handleOpenModal}
            className="text-black flex items-center justify-center gap-2 px-4 py-7 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add new service
          </Button> */}

          <div className="">
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingServiceId ? "Edit Service" : "Add New Service"}
                  </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6 pb-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="serviceName"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Service name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter service name"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Set up key parameters to ensure secure
                              verification
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="operator"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Mobile Network Operator (MNO)</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose MNO" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="MTN">MTN</SelectItem>
                                <SelectItem value="Airtel">Airtel</SelectItem>
                                <SelectItem value="Glo">Glo</SelectItem>
                                <SelectItem value="9mobile">9mobile</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormDescription>
                              Choose the mobile network operators (MNOs) you
                              wish to target for this service
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="serviceId"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Service ID</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter service ID"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              The unique identifier for your service
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="serviceCode"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Short code</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter short code"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              The short numeric code used to access your service
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="serviceType"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Service Type</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select service type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="sms-mo">SMS</SelectItem>
                                {/* <SelectItem value="ussd">USSD</SelectItem> */}
                                {/* <SelectItem value="voice">Voice</SelectItem> */}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="hostingType"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Hosting Type</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select hosting type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {/* <SelectItem value="br-hosted">BR Hosted</SelectItem> */}
                                <SelectItem value="self-hosted">
                                  Self Hosted
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="pricePoint"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel>Price Point</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Enter price point"
                              {...field}
                              onChange={(e) =>
                                field.onChange(e.target.valueAsNumber)
                              }
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Callback URLs</h3>

                      <FormField
                        control={form.control}
                        name="smsCallbackUrl"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>SMS Callback URL</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter SMS callback URL"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="subscriptionCallbackUrl"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Subscription Callback URL</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter subscription callback URL"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Specify the URL that will receive notifications
                              when a user subscribes to your service
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="contentDeliveryCallbackUrl"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Content Delivery URL</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter content delivery URL"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="unsubscriptionCallbackUrl"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>Unsubscription Callback URL</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter unsubscription callback URL"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Provide a URL to receive notifications when users
                              unsubscribe from your service
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {/* <FormField
                        control={form.control}
                        name="ussdCallbackUrl"
                        render={({ field }) => (
                          <FormItem className="space-y-2">
                            <FormLabel>USSD Callback URL</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter USSD callback URL"
                                {...field}
                              />
                            </FormControl>
                            <FormDescription>
                              Provide a URL to receive notifications when users
                              unsubscribe from your service
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      /> */}
                    </div>

                    <DialogFooter>
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="bg-green-600 hover:bg-green-700"
                        disabled={isLoading}
                      >
                        {isLoading
                          ? "Saving..."
                          : editingServiceId
                          ? "Update"
                          : "Add"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Services Area */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8 min-h-[400px] w-full">
          {isLoading ? (
            <div className="h-full flex items-center justify-center">
              <p>Loading services...</p>
            </div>
          ) : smsServices.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="mb-4">
                <Image
                  src={Addserviceimage || "/placeholder.svg"}
                  alt="No services"
                  className="w-40 h-40"
                />
              </div>
              <p className="text-sm text-gray-500 mb-4">
                No Services added yet!
              </p>
            </div>
          ) : (
            <>
              <>
                <div className="grid grid-cols-1 gap-4 mb-4">
                  {paginatedServices.map((service) => (
                    <div
                      key={service.id}
                      className="p-4 border rounded-lg flex justify-between items-center"
                    >
                      <div>
                        <h3 className="font-medium">{service.serviceName}</h3>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-white p-1.5 bg-green-600 rounded-full"
                        >
                          <Check className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditService(service)}
                        >
                          <Pencil className="h-5 w-5" />
                          <span className="sr-only">Edit service</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500"
                          onClick={() => handleDeleteService(service.id)}
                        >
                          <Trash2 className="h-5 w-5" />
                          <span className="sr-only">Delete service</span>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delete Confirmation Dialog */}
                <Dialog
                  open={deleteDialogOpen}
                  onOpenChange={setDeleteDialogOpen}
                >
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Delete Service</DialogTitle>
                      <DialogDescription>
                        Are you sure you want to delete this service? This
                        action cannot be undone.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setDeleteDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button variant="destructive" onClick={confirmDelete}>
                        Delete
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </>

              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2 mt-6">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Previous page</span>
                  </Button>

                  {getPageNumbers().map((page, index) => (
                    <React.Fragment key={index}>
                      {typeof page === "number" ? (
                        <Button
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className={
                            currentPage === page ? "bg-purple-500" : ""
                          }
                        >
                          {page}
                        </Button>
                      ) : (
                        <span className="px-2">...</span>
                      )}
                    </React.Fragment>
                  ))}

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      setCurrentPage(Math.min(currentPage + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Next page</span>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Save Button */}
        <div className="flex flex-col items-center mb-8">
          <Button
            onClick={handleOpenModal}
            className="w-full max-w-xs bg-purple-500 hover:bg-purple-600 text-white mb-2"
          >
            <Plus className="w-4 h-4" />
            Add new service
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettings;
