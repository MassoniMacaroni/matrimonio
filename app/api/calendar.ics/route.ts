import { NextRequest, NextResponse } from "next/server";
import { buildIcsContent } from "@/lib/calendar";

/**
 * Serves an RFC 5545 .ics file over HTTP with inline disposition so mobile
 * browsers (especially iOS Safari) open the native Calendar app directly.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const eventName = searchParams.get("name") || "Julia & Jonathan Wedding";
  const eventDate = searchParams.get("date") || "20270918";
  const eventLocation =
    searchParams.get("location") || "The Rocks, Sydney NSW, Australia";
  const eventDetails =
    searchParams.get("details") ||
    "Save the date for the wedding celebration of Julia & Jonathan! Formal invitation to follow.";

  const icsContent = buildIcsContent({
    eventName,
    eventDate,
    eventLocation,
    eventDetails,
  });

  return new NextResponse(icsContent, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="jules-and-jon-save-the-date.ics"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
