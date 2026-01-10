"use client";

import React, { useEffect, useState } from "react";
import useTopUpStore, {
  useCustomerStore,
  useUserDetailStore,
} from "@/store/userStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Coins } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import paystackimage from "@/components/assests/paystack.svg";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import Image from "next/image";

interface UserDetailsProps {
  userId: string | undefined;
}

export function UserDetails({ userId }: UserDetailsProps) {
  const { amount, isProcessing, errors, setAmount, topUp } = useTopUpStore();
  const [isOpen, setIsOpen] = useState(false);
  const { userDetail, isLoading, error, fetchUserDetail, userAmount } =
    useUserDetailStore();

  useEffect(() => {
    if (userId) {
      fetchUserDetail(userId);
    } else {
      console.error("No userId provided to UserDetails component");
    }
  }, [userId, fetchUserDetail]);

  if (!userId) {
    return <ErrorDisplay message="No user ID provided" />;
  }

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error) {
    console.log("Rendering error display:", error);
    return <ErrorDisplay message={error} />;
  }

  if (!userDetail) {
    return <ErrorDisplay message="User not found" />;
  }

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "" || /^\d+$/.test(value)) {
      setAmount(value);
    }
  };

  const handleTopUp = async () => {
    if (amount && Number(amount) > 0) {
      await topUp(userDetail.id.toString());
      if (!error) {
        setIsOpen(false); // Close the dialog on success
        fetchUserDetail(userId);
      }
    }
  };

  // Mobile table view component for small screens
  const MobileUserInfoCard = () => (
    <div className="block md:hidden">
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <div className="space-y-4">
            <div>
              <span className="text-sm font-medium text-gray-500">Customer Name</span>
              <p className="mt-1 text-base font-medium">{`${userDetail.firstName} ${userDetail.lastName}`}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">User ID</span>
              <p className="mt-1 text-base">{userDetail.id}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Phone Number</span>
              <p className="mt-1 text-base">{userDetail.phoneNumber}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Email</span>
              <p className="mt-1 text-base">{userDetail.email}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Status</span>
              <div className="mt-1">
                <Badge
                  variant={userDetail.isActive ? "default" : "destructive"}
                  className="bg-green-100 text-green-800 hover:bg-green-100 text-sm px-3 py-1"
                >
                  {userDetail.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="p-4 sm:p-5 md:p-6 max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Users unit management</h1>
        <p className="text-sm text-muted-foreground">
          Allocate SMS units to customers.
        </p>
      </div>

      {/* Mobile view */}
      <MobileUserInfoCard />

      {/* Desktop view */}
      <div className="hidden md:block">
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer Name</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="py-4">{`${userDetail.firstName} ${userDetail.lastName}`}</TableCell>
                    <TableCell className="py-4">{userDetail.id}</TableCell>
                    <TableCell className="py-4">{userDetail.phoneNumber}</TableCell>
                    <TableCell className="py-4">{userDetail.email}</TableCell>
                    <TableCell className="py-4">
                      <Badge
                        variant={userDetail.isActive ? "default" : "destructive"}
                        className="bg-green-100 text-green-800 hover:bg-green-100"
                      >
                        {userDetail.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">•••</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="w-full rounded-lg shadow-sm">
        <CardContent className="p-5">
          {/* Mobile view for balance card */}
          <div className="flex flex-col md:hidden space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <Coins className="h-6 w-6 text-purple-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  User unit balance
                </p>
                <p className="text-2xl font-bold text-purple-800">
                  {userAmount}
                </p>
              </div>
            </div>
            <Separator className="w-full" />
            <div className="w-full">
              <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 text-white hover:bg-green-700 w-full py-6 text-base">
                    Add unit
                  </Button>
                </DialogTrigger>
                <p className="text-sm font-medium text-gray-600 text-center mt-2">
                  TopUp user unit
                </p>
                
                <DialogContent className="w-11/12 p-0 max-w-md mx-auto">
                  <div className="rounded-xl bg-white p-5 md:p-8 shadow-sm">
                    <div className="space-y-6">
                      <h2 className="text-2xl font-medium">
                        Fund wallet
                      </h2>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label
                            htmlFor="amount"
                            className="text-sm text-muted-foreground"
                          >
                            Enter amount
                          </label>
                          <Input
                            id="amount"
                            type="text"
                            inputMode="numeric"
                            pattern="\d*"
                            placeholder="Enter amount"
                            value={amount}
                            onChange={handleAmountChange}
                            className="text-lg h-14"
                          />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Lorem ipsum dolor sit amet consectetur. Quis morbi nulla
                          mauris quisque pretium risus eleifend.
                        </p>
                      </div>
                      <Button
                        className="w-full bg-emerald-600 py-6 text-lg hover:bg-emerald-700"
                        onClick={handleTopUp}
                        disabled={isProcessing || !amount || Number(amount) <= 0}
                      >
                        {isProcessing ? "Processing..." : "Continue"}
                      </Button>
                      {error && (
                        <p className="text-red-500 text-sm text-center">{error}</p>
                      )}
                      <div className="pt-4 text-center">
                        <Image
                          src={paystackimage || "/placeholder.svg"}
                          alt="Paystack"
                          width={120}
                          height={30}
                          className="mx-auto"
                        />
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Desktop view for balance card */}
          <div className="hidden md:flex items-center justify-between">
            {/* Left Section */}
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <Coins className="h-6 w-6 text-purple-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  User unit balance
                </p>
                <p className="text-2xl font-bold text-purple-800">
                  {userAmount}
                </p>
              </div>
            </div>

            {/* Divider */}
            <Separator orientation="vertical" className="h-12" />

            {/* Right Section */}
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <div className="flex flex-col items-center gap-2">
                  <Button className="bg-green-600 text-white hover:bg-green-700">
                    Add unit
                  </Button>
                  <p className="text-sm font-medium text-gray-600">
                    TopUp user unit
                  </p>
                </div>
              </DialogTrigger>

              <DialogContent className="sm:max-w-md">
                <div className="rounded-xl bg-white p-6 shadow-sm md:p-8">
                  <div className="space-y-6">
                    <h2 className="text-2xl font-medium md:text-3xl">
                      Fund wallet
                    </h2>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label
                          htmlFor="amount"
                          className="text-sm text-muted-foreground"
                        >
                          Enter amount
                        </label>
                        <Input
                          id="amount"
                          type="text"
                          inputMode="numeric"
                          pattern="\d*"
                          placeholder="Enter amount"
                          value={amount}
                          onChange={handleAmountChange}
                          className="text-lg"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Lorem ipsum dolor sit amet consectetur. Quis morbi nulla
                        mauris quisque pretium risus eleifend.
                      </p>
                    </div>
                    <Button
                      className="w-full bg-emerald-600 py-6 text-lg hover:bg-emerald-700"
                      onClick={handleTopUp}
                      disabled={isProcessing || !amount || Number(amount) <= 0}
                    >
                      {isProcessing ? "Processing..." : "Continue"}
                    </Button>
                    {error && (
                      <p className="text-red-500 text-sm text-center">{error}</p>
                    )}
                    <div className="pt-4 text-center">
                      <Image
                        src={paystackimage || "/placeholder.svg"}
                        alt="Paystack"
                        width={120}
                        height={30}
                        className="mx-auto"
                      />
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-4 sm:p-5 md:p-6 max-w-7xl mx-auto space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Card>
        <CardContent className="p-5">
          <div className="grid gap-4">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ErrorDisplay({ message }: { message: string }) {
  return (
    <div className="p-4 sm:p-5 md:p-6 max-w-7xl mx-auto">
      <Card>
        <CardContent className="p-5">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-medium text-red-600">Error</h3>
            <p className="text-muted-foreground">{message}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}