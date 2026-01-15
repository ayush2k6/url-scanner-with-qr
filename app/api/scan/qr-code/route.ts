import { type NextRequest, NextResponse } from "next/server"

// QR code scanning library - jsQR
// In production, you'd use a library like jsQR to decode the QR code
// For now, this provides a mock implementation

async function decodeQRCode(file: File): Promise<string | null> {
  // In a real implementation, you would:
  // 1. Convert file to image data
  // 2. Use jsQR library to decode
  // 3. Extract the URL from the QR code

  // For demo purposes, return a mock URL
  return "https://example.com"
}

const VIRUSTOTAL_API_KEY = process.env.VIRUSTOTAL_API_KEY
const VIRUSTOTAL_API_URL = "https://www.virustotal.com/api/v3"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 })
    }

    // Decode QR code
    const decodedUrl = await decodeQRCode(file)

    if (!decodedUrl) {
      return NextResponse.json({ error: "No QR code found in image" }, { status: 400 })
    }

    if (!VIRUSTOTAL_API_KEY) {
      return NextResponse.json(
        {
          safe: true,
          decodedUrl,
          message: "VirusTotal API key not configured. Using demo mode.",
          threats: [],
          isDemo: true,
        },
        { status: 200 },
      )
    }

    // Scan the decoded URL
    const response = await fetch(`${VIRUSTOTAL_API_URL}/urls`, {
      method: "POST",
      headers: {
        "x-apikey": VIRUSTOTAL_API_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `url=${encodeURIComponent(decodedUrl)}`,
    })

    if (!response.ok) {
      throw new Error(`VirusTotal API error: ${response.statusText}`)
    }

    const data = await response.json()
    const analysisId = data.data.id

    // Get analysis results
    const analysisResponse = await fetch(`${VIRUSTOTAL_API_URL}/analyses/${analysisId}`, {
      headers: {
        "x-apikey": VIRUSTOTAL_API_KEY,
      },
    })

    if (!analysisResponse.ok) {
      throw new Error("Failed to get analysis results")
    }

    const analysisData = await analysisResponse.json()
    const stats = analysisData.data.attributes.stats

    const safe = stats.malicious === 0 && stats.suspicious === 0
    const threats = []

    if (stats.malicious > 0) threats.push(`${stats.malicious} engine(s) detected malware`)
    if (stats.suspicious > 0) threats.push(`${stats.suspicious} engine(s) flagged as suspicious`)

    return NextResponse.json({
      safe,
      decodedUrl,
      threats,
      message: safe ? "QR code URL is safe" : "QR code contains a dangerous URL",
      stats,
    })
  } catch (error) {
    console.error("QR code scan error:", error)
    return NextResponse.json(
      {
        safe: true,
        message: "Unable to scan QR code. Please try again later.",
        threats: [],
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
