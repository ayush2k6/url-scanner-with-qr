"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Loader2, Upload } from "lucide-react"

interface Props {
  onScanComplete: (result: any) => void
}

export default function QrCodeUpload({ onScanComplete }: Props) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const [fileName, setFileName] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (file: File) => {
    if (!file) return

    // Validate image file
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file")
      return
    }

    setLoading(true)
    setError("")
    setResult(null)
    setFileName(file.name)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/scan/qr-code", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("QR code scan failed")
      }

      const data = await response.json()
      setResult(data)
      onScanComplete({
        input: data.decodedUrl || "QR Code",
        safe: data.safe,
        timestamp: new Date(),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const file = e.dataTransfer.files[0]
          if (file) handleFileSelect(file)
        }}
        className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:border-cyan-500 transition-colors bg-slate-900/50"
      >
        <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <p className="text-white font-medium mb-2">Upload a QR code image</p>
        <p className="text-slate-400 text-sm mb-4">PNG, JPG, GIF supported</p>
        <Button className="bg-cyan-500 hover:bg-cyan-600 text-white">Select Image</Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center p-8 bg-slate-900/50 rounded-lg">
          <Loader2 className="w-6 h-6 text-cyan-500 animate-spin mr-3" />
          <span className="text-slate-300">Scanning QR code...</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 flex gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <Card
          className={`p-6 border-l-4 ${result.safe ? "bg-green-500/10 border-l-green-500" : "bg-red-500/10 border-l-red-500"}`}
        >
          <div className="flex gap-4">
            {result.safe ? (
              <CheckCircle className="w-8 h-8 text-green-400 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-8 h-8 text-red-400 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h3 className={`font-semibold text-lg mb-2 ${result.safe ? "text-green-400" : "text-red-400"}`}>
                {result.safe ? "QR Code is Safe" : "Threats Detected"}
              </h3>
              {result.decodedUrl && (
                <p className="text-sm text-slate-300 mb-2 break-all">
                  <span className="font-medium">Decoded URL:</span> {result.decodedUrl}
                </p>
              )}
              {result.threats && result.threats.length > 0 && (
                <div className="space-y-1">
                  <p className="text-sm text-slate-300 font-medium mb-2">Detected Issues:</p>
                  <ul className="space-y-1">
                    {result.threats.map((threat: string, idx: number) => (
                      <li key={idx} className="text-sm text-slate-400 flex gap-2">
                        <span className="text-red-400">•</span> {threat}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
