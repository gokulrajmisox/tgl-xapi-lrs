import { NextResponse } from "next/server";

function retiredResponse() {
  return NextResponse.json(
    {
      error:
        "Self-checkout is retired on Flowgrid Learning. Course access is assigned internally by your Flowgrid administrator.",
    },
    { status: 403 },
  );
}

export async function GET() {
  return retiredResponse();
}

export async function POST() {
  return retiredResponse();
}
