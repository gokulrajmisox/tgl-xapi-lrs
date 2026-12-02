import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Self-checkout is disabled on Flowgrid Learning. Ask your Flowgrid administrator to assign your courses.",
    },
    { status: 403 },
  );
}
