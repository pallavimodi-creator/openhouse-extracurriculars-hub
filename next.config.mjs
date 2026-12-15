// A stable id for THIS build/deploy. On Vercel it's the commit SHA; locally
// it's a per-dev-start stamp. Baked into the client bundle (NEXT_PUBLIC_*) as
// the "version the page was loaded with", and read back at runtime by
// /api/version so a long-lived tab can detect a new deploy and refresh.
const BUILD_ID =
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.VERCEL_DEPLOYMENT_ID ||
  `dev-${Date.now()}`;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BUILD_ID: BUILD_ID,
  },
};
export default nextConfig;
