import { NextResponse } from "next/server";

export function checkOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);

  if (origin && origin !== url.origin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return null;
}
