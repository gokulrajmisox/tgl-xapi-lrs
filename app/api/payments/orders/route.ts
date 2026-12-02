import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { orders: [], message: "Course access is assigned internally by your Flowgrid administrator." },
    { status: 200 },
  );
}

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Course purchasing is disabled on Flowgrid Learning. Your administrator manages course assignments.",
    },
    { status: 403 },
  );
}
