"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react"

interface Props {
  onScanComplete: (result: any) => void
}

export default function UrlScanner({ onScanComplete }: Props) {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  const handleScan = async () => {
    if (!url.trim()) {
      setError("Please enter a URL")
      return
    }

    setLoading(true)
    setError("")
    setResult(null)

    try {
      const response = await fetch("/api/scan/url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      })

      if (!response.ok) {
        throw new Error("Scan failed")
      }

      const data = await response.json()
      setResult(data)
      onScanComplete({
        input: url,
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
      <div className="flex gap-2">
        <Input
          type="url"
          placeholder="Enter URL (e.g., https://example.com)"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setError("")
          }}
          onKeyPress={(e) => e.key === "Enter" && handleScan()}
          disabled={loading}
          className="bg-slate-900 border-slate-700 text-white placeholder-slate-500"
        />
        <Button
          onClick={handleScan}
          disabled={loading}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-8"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Scanning
            </>
          ) : (
            "Scan"
          )}
        </Button>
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
                {result.safe ? "URL is Safe" : "Threats Detected"}
              </h3>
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
              {result.message && <p className="text-sm text-slate-300 mt-2">{result.message}</p>}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
