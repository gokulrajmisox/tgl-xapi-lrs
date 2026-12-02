import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Payment callbacks are disabled on Flowgrid Learning." },
    { status: 403 },
  );
}
