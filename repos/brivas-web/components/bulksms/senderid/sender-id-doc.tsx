import type React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useDenySID, useSenderDetailsStore } from "@/store/userStore";
import Link from "next/link";

interface SenderIDDocumentsProps {
  senderID: any | null;
}

export const SenderIDDocuments: React.FC<SenderIDDocumentsProps> = ({
  senderID,
}) => {
  const [denyReason, setDenyReason] = useState("");
  const {
    fetchCustomerSenderIDs,
    fetchSenderIDDetails,
    customerSenderIDs,
    selectedSenderID,
    status,
  } = useSenderDetailsStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { fetchdenySID, isLoading, error } = useDenySID();

  const handleDeny = async () => {
    await fetchdenySID(senderID, denyReason);
    setIsDialogOpen(false);
    setDenyReason("");
    window.location.reload();
  };

  useEffect(() => {
    // console.log("DataTableDemo received data:", data)
  }, [status]);
  if (!senderID) {
    return <div className="p-4">Please select a sender ID to view details</div>;
  }

  return (
    <Card className="p-6 space-y-6">
      <div className="grid grid-cols-2 gap-6">
        {/* ID Info */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            SID:
          </label>
          <p className="mt-1 text-gray-900">{selectedSenderID.sender.senderId}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Product:
          </label>
          <p className="mt-1 text-gray-900">{selectedSenderID.sender.type}</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Company:
          </label>
          <p className="mt-1 text-gray-900">Sample LTD</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            User ID:
          </label>
          <p className="mt-1 text-gray-900">{selectedSenderID.sender.id}</p>
        </div>

        {/* CAC Document */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            CAC Doc
          </label>
          <div className="flex items-center gap-2 mt-1">
            <Link
              href={selectedSenderID.docs.cac}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileText className="text-blue-500" />
            </Link>
            {/* <a
              href={selectedSenderID.docs.cac}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              {senderID.uploadedCAC.originalname}
            </a> */}
          </div>
        </div>

        {/* Regulatory Document */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            License
          </label>
          <div className="flex items-center gap-2 mt-1">
            <Link
              href={selectedSenderID.docs.license}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileText className="text-blue-500" />
            </Link>
            {/* <a
              href={selectedSenderID.docs.license}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline"
            >
              {senderID.uploadedRegulatory.originalname}
            </a> */}
          </div>
        </div>

        {/* Other Documents placeholder */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Other Docs
          </label>
          <div className="flex items-center gap-2 mt-1">
            <Link
              href={selectedSenderID.docs.others}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileText className="text-blue-500" />
            </Link>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-center gap-4 mt-6">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive">Deny Request</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Deny Request</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Please provide a reason for denial
                </label>
                <Textarea
                  value={denyReason}
                  onChange={(e) => setDenyReason(e.target.value)}
                  placeholder="Enter reason for denial..."
                  className="min-h-[100px]"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDeny}
                  disabled={!denyReason.trim()}
                >
                  Confirm Denial
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <Button
          variant="outline"
          className="bg-green-600 text-white hover:bg-green-700"
        >
          Forward
        </Button>
      </div>
    </Card>
  );
};
