import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Upload,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Addserviceimage from "@/components/assests/sms-addservices-img.svg";
import Image from "next/image";
import { SMSHistoryTable } from "./table";

const LogsandMonitoring = () => {
  return (
    <div className="w-full max-w-[100vw] px-4 md:px-6 lg:px-8">
      <div className="overflow-x-auto">
        <SMSHistoryTable />
      </div>
    </div>
  );
};

export default LogsandMonitoring;
