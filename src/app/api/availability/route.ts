import { NextResponse } from "next/server";
import { getAvailability } from "@/lib/booking-store";

/** GET /api/availability?tanggal=YYYY-MM-DD&paket=<id>&ruang=<id>
 *  Slots the studio has already booked are returned as PENUH. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const tanggal = url.searchParams.get("tanggal") ?? "";
  const paket = url.searchParams.get("paket") ?? "";
  const ruang = url.searchParams.get("ruang") ?? "";

  try {
    return NextResponse.json(await getAvailability(tanggal, paket, ruang));
  } catch (error) {
    const status = error instanceof Error && "status" in error ? Number(error.status) : 500;
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal memuat ketersediaan." },
      { status },
    );
  }
}
