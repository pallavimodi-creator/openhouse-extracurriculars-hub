import { NextResponse } from "next/server";

// Always reflects the CURRENTLY deployed build — never cached. The client
// (VersionWatcher) polls this and compares it to the build id baked into the
// bundle it is running; when they differ, a new deploy is live and the tab
// reloads itself. Uses the same source as next.config's NEXT_PUBLIC_BUILD_ID
// so the two match on the same deploy (and never false-trigger in dev).
export const dynamic = "force-dynamic";
export const revalidate = 0;

export function GET() {
  const version =
    process.env.NEXT_PUBLIC_BUILD_ID ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    "dev";
  return NextResponse.json(
    { version },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
