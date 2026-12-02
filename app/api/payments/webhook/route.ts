import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { status: "ignored", message: "Billing webhooks are retired on Flowgrid Learning." },
    { status: 200 },
  );
}
