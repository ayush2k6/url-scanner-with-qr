import { type NextRequest, NextResponse } from "next/server"

const VIRUSTOTAL_API_KEY = process.env.VIRUSTOTAL_API_KEY
const VIRUSTOTAL_API_URL = "https://www.virustotal.com/api/v3"

export async function POST(request: NextRequest) {
  try {
    const { url, isQrCode } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    if (!VIRUSTOTAL_API_KEY) {
      return NextResponse.json(
        {
          safe: true,
          message: "VirusTotal API key not configured. Using demo mode.",
          threats: [],
          isDemo: true,
        },
        { status: 200 },
      )
    }

    // Check URL with VirusTotal API
    const response = await fetch(`${VIRUSTOTAL_API_URL}/urls`, {
      method: "POST",
      headers: {
        "x-apikey": VIRUSTOTAL_API_KEY,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `url=${encodeURIComponent(url)}`,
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
    if (stats.undetected === 0 && !safe) threats.push("Unknown threat detected")

    return NextResponse.json({
      safe,
      threats,
      message: safe ? "No threats detected" : "This URL may be dangerous",
      stats,
      isQrCode: isQrCode || false,
    })
  } catch (error) {
    console.error("Scan error:", error)
    return NextResponse.json(
      {
        safe: true,
        message: "Unable to scan URL. Please try again later.",
        threats: [],
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
