"use client";

import { useEffect } from "react";
import { useUserDetailStore } from "@/store/userStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Coins } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface SenderDetailsProps {
  userId: string | undefined;
}

export function SenderDetails({ userId }: SenderDetailsProps) {
  const { userDetail, isLoading, error, fetchUserDetail } =
    useUserDetailStore();

  useEffect(() => {
    // console.log("UserDetails component mounted with userId:", userId)
    if (userId) {
      fetchUserDetail(userId);
    } else {
      console.error("No userId provided to UserDetails component");
    }
  }, [userId, fetchUserDetail]);

  // console.log("Current state:", { userDetail, isLoading, error })

  if (!userId) {
    return <ErrorDisplay message="No user ID provided" />;
  }

  if (isLoading) {
    // console.log("Rendering loading skeleton")
    return <LoadingSkeleton />;
  }

  if (error) {
    console.log("Rendering error display:", error);
    return <ErrorDisplay message={error} />;
  }

  if (!userDetail) {
    // console.log("User detail not found")
    return <ErrorDisplay message="User not found" />;
  }

  // console.log("Rendering user details:", userDetail)

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Users unit management</h1>
        <p className="text-muted-foreground">
          Lorem ipsum dolor sit amet consectetur. Quis morbi nulla mauris
          quisque
        </p>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search" className="pl-9 bg-pink-50" />
        </div>
        <Button variant="outline" className="bg-pink-50">
          User name
          <Filter className="ml-2 h-4 w-4" />
        </Button>
      </div>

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
                  <TableCell>{`${userDetail.firstName} ${userDetail.lastName}`}</TableCell>
                  <TableCell>{userDetail.id}</TableCell>
                  <TableCell>{userDetail.phoneNumber}</TableCell>
                  <TableCell>{userDetail.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={userDetail.isActive ? "default" : "destructive"}
                      className="bg-green-100 text-green-800 hover:bg-green-100"
                    >
                      {userDetail.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>•••</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="w-full max-w-lg rounded-lg shadow-sm">
        <CardContent className="flex items-center justify-between p-6">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
              <Coins className="h-6 w-6 text-purple-700" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">
                User unit balance
              </p>
              <p className="text-2xl font-bold text-purple-800">200.00</p>
            </div>
          </div>

          {/* Divider */}
          <Separator orientation="vertical" className="h-12" />

          {/* Right Section */}
          <div className="flex flex-col items-center gap-2">
            <Button className="bg-green-600 text-white hover:bg-green-700">
              Add unit
            </Button>
            <p className="text-sm font-medium text-gray-600">TopUp user unit</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Card>
        <CardContent className="p-6">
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
    <div className="p-6 max-w-7xl mx-auto">
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-medium text-red-600">Error</h3>
            <p className="text-muted-foreground">{message}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
