"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UrlScanner from "@/components/scanner/url-scanner"
import FileScanner from "@/components/scanner/file-scanner"
import QrCodeScanner from "@/components/scanner/qr-code-scanner"
import QrCodeUpload from "@/components/scanner/qr-code-upload"
import { Shield, BarChart3 } from "lucide-react"

export default function Home() {
  const [recentScans, setRecentScans] = useState<any[]>([])

  const handleScanComplete = (result: any) => {
    setRecentScans((prev) => [result, ...prev].slice(0, 5))
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">SecureCheck</h1>
                <p className="text-xs text-slate-400">URL, File & QR Code Scanner</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-slate-400 text-sm">
              <BarChart3 className="w-4 h-4" />
              <span>Real-time Threat Detection</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4 text-balance">Scan & Verify Security</h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto text-balance">
            Check URLs, files, and QR codes for malware, phishing, and other threats in real-time
          </p>
        </div>

        {/* Scanner Tabs */}
        <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm mb-8">
          <Tabs defaultValue="url" className="w-full">
            <TabsList className="bg-slate-900/50 border-b border-slate-700 rounded-none w-full justify-start h-auto p-0">
              <TabsTrigger
                value="url"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-cyan-500 data-[state=active]:bg-transparent px-6 py-4"
              >
                URL Scanner
              </TabsTrigger>
              <TabsTrigger
                value="file"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-cyan-500 data-[state=active]:bg-transparent px-6 py-4"
              >
                File Scanner
              </TabsTrigger>
              <TabsTrigger
                value="qr-scan"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-cyan-500 data-[state=active]:bg-transparent px-6 py-4"
              >
                Scan QR Code
              </TabsTrigger>
              <TabsTrigger
                value="qr-upload"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-cyan-500 data-[state=active]:bg-transparent px-6 py-4"
              >
                Upload QR Code
              </TabsTrigger>
            </TabsList>

            <div className="p-8">
              <TabsContent value="url" className="mt-0">
                <UrlScanner onScanComplete={handleScanComplete} />
              </TabsContent>

              <TabsContent value="file" className="mt-0">
                <FileScanner onScanComplete={handleScanComplete} />
              </TabsContent>

              <TabsContent value="qr-scan" className="mt-0">
                <QrCodeScanner onScanComplete={handleScanComplete} />
              </TabsContent>

              <TabsContent value="qr-upload" className="mt-0">
                <QrCodeUpload onScanComplete={handleScanComplete} />
              </TabsContent>
            </div>
          </Tabs>
        </Card>

        {/* Recent Scans */}
        {recentScans.length > 0 && (
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Recent Scans</h3>
            <div className="space-y-3">
              {recentScans.map((scan, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-700"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{scan.input}</p>
                    <p className="text-xs text-slate-400">{new Date(scan.timestamp).toLocaleString()}</p>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      scan.safe ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {scan.safe ? "Safe" : "Threat Detected"}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </main>
  )
}
