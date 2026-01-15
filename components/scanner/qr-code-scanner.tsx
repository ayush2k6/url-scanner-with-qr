"use client"

import { useState, useRef, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Camera } from "lucide-react"

interface Props {
  onScanComplete: (result: any) => void
}

export default function QrCodeScanner({ onScanComplete }: Props) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [scannedData, setScannedData] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    // Request camera permissions
    const requestCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setHasPermission(true)

        // Simulate QR code reading (in production, use jsQR library)
        const canvas = document.createElement("canvas")
        const context = canvas.getContext("2d")

        const scanInterval = setInterval(() => {
          if (videoRef.current && context) {
            canvas.width = videoRef.current.videoWidth
            canvas.height = videoRef.current.videoHeight
            context.drawImage(videoRef.current, 0, 0)

            // In production, use jsQR to decode the QR code
            // For now, this is a placeholder
          }
        }, 100)

        return () => clearInterval(scanInterval)
      } catch (err) {
        setHasPermission(false)
        setError("Camera access denied. Please enable camera permissions.")
      }
    }

    requestCamera()
  }, [])

  const handleScanQR = async (detectedUrl: string) => {
    setLoading(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/scan/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: detectedUrl, isQrCode: true }),
      })

      if (!response.ok) {
        throw new Error("Scan failed")
      }

      const data = await response.json()
      setResult(data)
      onScanComplete({
        input: detectedUrl,
        safe: data.safe,
        timestamp: new Date(),
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (hasPermission === false) {
    return (
      <div className="space-y-6">
        <div className="p-6 bg-red-500/10 border border-red-500/50 rounded-lg">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-red-400 mb-1">Camera Access Denied</h3>
              <p className="text-sm text-slate-300">
                Please enable camera permissions in your browser settings to scan QR codes.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 rounded-lg overflow-hidden">
        {hasPermission && <video ref={videoRef} autoPlay playsInline className="w-full aspect-video object-cover" />}
        {!hasPermission && (
          <div className="aspect-video flex items-center justify-center bg-slate-900">
            <div className="text-center">
              <Camera className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">Initializing camera...</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-blue-500/10 border border-blue-500/50 rounded-lg text-blue-400 text-sm">
        <p>Point your camera at a QR code. The app will automatically detect and scan it.</p>
      </div>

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
                {result.safe ? "QR Code URL is Safe" : "Threats Detected"}
              </h3>
              <p className="text-sm text-slate-300 mb-2 truncate">
                <span className="font-medium">URL:</span> {scannedData}
              </p>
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
