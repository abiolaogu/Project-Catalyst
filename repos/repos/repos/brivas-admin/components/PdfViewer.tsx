"use client"

import { useState } from "react"
import { ChevronDown, Download, Minus, Plus, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default function Component() {
  const [zoom, setZoom] = useState(100)
  const [page, setPage] = useState(1)

  return (
    <div className="min-h-screen bg-purple-50">
      {/* PDF Viewer Toolbar */}
      <div className="bg-gray-100 border-b border-gray-300 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" className="p-1">
            <Menu className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="p-1">
              <ChevronDown className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-700">Page</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={page}
              onChange={(e) => setPage(Number(e.target.value))}
              className="w-8 text-center text-sm border border-gray-300 rounded px-1"
            />
            <span className="text-sm text-gray-700">of 02</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">Zoom</span>
            <Button variant="ghost" size="sm" className="p-1" onClick={() => setZoom(Math.max(25, zoom - 25))}>
              <Minus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-1" onClick={() => setZoom(Math.min(200, zoom + 25))}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          <span className="text-sm">Download</span>
        </Button>
      </div>

      {/* Certificate Display */}
      <div className="flex justify-center py-8">
        <div
          className="bg-white shadow-lg"
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "top center",
          }}
        >
          <Image
            src="/certificate.png"
            alt="Certificate of Registration of Business Name"
            width={600}
            height={800}
            className="max-w-none"
          />
        </div>
      </div>
    </div>
  )
}
