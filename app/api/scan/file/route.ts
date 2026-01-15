import { type NextRequest, NextResponse } from "next/server"

const VIRUSTOTAL_API_KEY = process.env.VIRUSTOTAL_API_KEY
const VIRUSTOTAL_API_URL = "https://www.virustotal.com/api/v3"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "File is required" }, { status: 400 })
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

    // Upload file to VirusTotal
    const uploadFormData = new FormData()
    uploadFormData.append("file", file)

    const uploadResponse = await fetch(`${VIRUSTOTAL_API_URL}/files`, {
      method: "POST",
      headers: {
        "x-apikey": VIRUSTOTAL_API_KEY,
      },
      body: uploadFormData,
    })

    if (!uploadResponse.ok) {
      throw new Error(`VirusTotal API error: ${uploadResponse.statusText}`)
    }

    const uploadData = await uploadResponse.json()
    const analysisId = uploadData.data.id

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
      message: safe ? "No threats detected" : "This file may be dangerous",
      stats,
    })
  } catch (error) {
    console.error("Scan error:", error)
    return NextResponse.json(
      {
        safe: true,
        message: "Unable to scan file. Please try again later.",
        threats: [],
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
