"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useSenderIds } from "@/store";

export default function Page() {
  const { senderIdDetail, fetchSenderIdDetail, validateSenderId, isLoading, error } = useSenderIds();

  // console.log("[SenderIdDetail] render", { senderIdDetail });

  // Robust ID extraction: dynamic route param, fallback to search param ?id=
  const searchParams = useSearchParams();
  const { id: idFromRoute } = useParams<{ id: string }>();
  const idFromQuery = searchParams.get("id") || undefined;
  const resolvedId = idFromRoute ?? idFromQuery ?? "";

  useEffect(() => {
    if (resolvedId) {
      fetchSenderIdDetail(resolvedId).catch((e:any) => console.error("[SenderIdDetail] fetch error", e));
    }
  }, [resolvedId, fetchSenderIdDetail]);

  // Status derived either from URL or fetched detail
  const status = (searchParams.get("status") || (senderIdDetail?.status ?? "")).toLowerCase();
  let statusLabel = "Pending";
  let statusColor = "bg-yellow-500";
  if (status === "active" || status === "approved") {
    statusLabel = "Approved";
    statusColor = "bg-green-500";
  } else if (status === "denied" || status === "rejected") {
    statusLabel = "Denied";
    statusColor = "bg-red-500";
  }

  // Add state for dialog visibility
  const [openViewer, setOpenViewer] = useState<{
    type: null | "cac" | "license" | "other";
  }>({ type: null });

  const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);

  const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");
  const toAbsoluteDocUrl = (path: string): string => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const normalized = path.replace(/\\/g, "/").replace(/^\//, "");
    return `${apiBase}/${normalized}`;
  };

  useEffect(() => {
    let revokeUrl: string | null = null;
    const fetchAndPreview = async () => {
      if (!openViewer.type) {
        setDocPreviewUrl(null);
        return;
      }
      const kind = openViewer.type;
      const docs = (senderIdDetail as any)?.docs as Array<any> | undefined;
      const candidate = Array.isArray(docs)
        ? docs.find((d) => {
            const k = (d?.kind || d?.name || "").toString().toLowerCase();
            if (kind === "other") return k.includes("other");
            return k.includes(kind);
          })
        : undefined;

      const path = candidate?.path ?? "";
      const url = toAbsoluteDocUrl(path);
      if (!url) {
        setDocPreviewUrl(null);
        return;
      }
      try {
        const resp = await fetch(url, { credentials: "include" });
        if (!resp.ok) throw new Error("Failed to fetch document");
        const blob = await resp.blob();
        const objectUrl = URL.createObjectURL(blob);
        revokeUrl = objectUrl;
        setDocPreviewUrl(objectUrl);
      } catch {
        // Fallback to direct URL if fetch fails (e.g., CORS but still publicly accessible)
        setDocPreviewUrl(url);
      }
    };
    fetchAndPreview();
    return () => {
      if (revokeUrl) {
        URL.revokeObjectURL(revokeUrl);
      }
    };
  }, [openViewer.type, senderIdDetail]);

  const senderId = useMemo(() => {
    if (!senderIdDetail) return resolvedId || "Unknown";
    return (senderIdDetail as any).sender_id ?? (senderIdDetail as any).sender ?? String(resolvedId || "Unknown");
  }, [senderIdDetail, resolvedId]);

  // Local ref to hold rejection reason
  const reasonRef = useRef<string>("");

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className=" mx-auto bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-4 p-6 border-b border-gray-200">
          <Link href={"/dashboard/sender-id"} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-medium text-gray-900">Sender ID {senderId}</h1>
            <div className={`w-2  animate-pulse h-2 ${statusColor} rounded-full`}></div>
            <span className="text-xs font-semibold text-gray-700">{statusLabel}</span>
          </div>
        </div>

        {/* Loading / Error state */}
        {isLoading && (
          <div className="p-6 text-sm text-gray-500">Loading...</div>
        )}
        {!!error && !isLoading && (
          <div className="p-6 text-sm text-red-600">{error}</div>
        )}

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Sender ID Name */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">Sender ID Name:</label>
            <div className="flex-1">
              <div className="bg-gray-100 px-4 py-3 rounded-lg text-gray-900">{senderId}</div>
            </div>
          </div>

          {/* Type */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">Type:</label>
            <div className="flex-1">
              <div className="bg-gray-100 px-4 py-3 rounded-lg text-gray-900">{(senderIdDetail as any)?.type ?? "Transactional SMS"}</div>
            </div>
          </div>

          {/* Company */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">Company:</label>
            <div className="flex-1">
              <div className="bg-gray-100 px-4 py-3 rounded-lg text-gray-900">{(senderIdDetail as any)?.account?.business ?? (senderIdDetail as any)?.["account.business"] ?? "N/A"}</div>
            </div>
          </div>

          {/* User ID */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">User ID:</label>
            <div className="flex-1">
              <div className="bg-gray-100 px-4 py-3 rounded-lg text-gray-900">{String((senderIdDetail as any)?.id ?? "N/A")}</div>
            </div>
          </div>

          {/* CAC Doc */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">CAC Doc:</label>
            <div className="flex-1">
              <Button
                type="button"
                className="flex justify-start gap-2 bg-gray-100 px-4 py-3 rounded-lg text-gray-900 hover:bg-gray-200 transition-colors w-full"
                onClick={() => setOpenViewer({ type: "cac" })}
              >
                <Download className="w-4 h-4" />
                {(((senderIdDetail as any)?.docs || []).find((d: any) => (d?.kind || d?.name || "").toString().toLowerCase().includes("cac"))?.name) ?? "Unavailable"}
              </Button>
            </div>
          </div>

          {/* License */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">License :</label>
            <div className="flex-1">
              <Button
                type="button"
                className="flex justify-start gap-2 bg-gray-100 px-4 py-3 rounded-lg text-gray-900 hover:bg-gray-200 transition-colors w-full"
                onClick={() => setOpenViewer({ type: "license" })}
              >
                <Download className="w-4 h-4" />
                {(((senderIdDetail as any)?.docs || []).find((d: any) => (d?.kind || d?.name || "").toString().toLowerCase().includes("license"))?.name) ?? "Unavailable"}
              </Button>
            </div>
          </div>

          {/* Other Docs */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="text-sm font-medium text-gray-700 w-32 flex-shrink-0">Other Docs:</label>
            <div className="flex-1">
              <Button
                type="button"
                className="flex justify-start gap-2 bg-gray-100 px-4 py-3 rounded-lg text-gray-900 hover:bg-gray-200 transition-colors w-full"
                onClick={() => setOpenViewer({ type: "other" })}
              >
                <Download className="w-4 h-4" />
                {(((senderIdDetail as any)?.docs || []).find((d: any) => (d?.kind || d?.name || "").toString().toLowerCase().includes("other"))?.name) ?? "Unavailable"}
              </Button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
          <Dialog>
            <DialogTrigger asChild>
              <button className={`px-6 py-2 text-white rounded-lg font-medium transition-colors bg-red-700 hover:bg-red-800`}>
                Deny Request
              </button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle> Reject SID</DialogTitle>
                <DialogDescription>
                  <strong className="text-black block mb-2">Reason for Rejection</strong>
                  <div className="mt-3">
                    <Textarea className="h-48" placeholder="please enter your reason for Rejection" onChange={(e) => (reasonRef.current = e.target.value)} />
                  </div>

                  <div className="flex mt-3 justify-end">
                    <Button
                      className="bg-red-700"
                      onClick={async () => {
                        if (!resolvedId) return;
                        const reason = reasonRef.current?.trim() || "";
                        try {
                          await validateSenderId(resolvedId, { approved: false, reason });
                        } catch (e) {
                          console.error("[SenderIdDetail] validate (reject) error", e);
                        }
                      }}
                    >
                      Deny Request
                    </Button>
                  </div>
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>

          <button
            className={`px-6 py-2 text-white rounded-lg font-medium transition-colors bg-green-800 hover:bg-green-900`}
            onClick={async () => {
              if (!resolvedId) return;
              try {
                await validateSenderId(resolvedId, { approved: true });
              } catch (e) {
                console.error("[SenderIdDetail] validate (approve) error", e);
              }
            }}
          >
            Approved
          </button>
        </div>
      </div>

      {/* PDF Viewer Dialog */}
      <Dialog open={!!openViewer.type} onOpenChange={() => setOpenViewer({ type: null })}>
        <DialogContent className="max-w-3xl w-full p-0x- bte shadow-none">
          <DialogHeader>
            <DialogTitle>Document Preview</DialogTitle>
            <DialogDescription>Preview the selected PDF document.</DialogDescription>
          </DialogHeader>
          {docPreviewUrl ? (
            <iframe src={docPreviewUrl} title="PDF Viewer" className="w-full h-[80vh] rounded-lg border-none" />
          ) : (
            <div className="p-6 text-sm text-gray-500">No document available.</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}


