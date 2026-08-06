/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true, // every route becomes dir/index.html — serve, GH Pages, nginx all agree
  // Set only by the Pages deploy workflow (/helping-hand). Local dev + e2e run at root.
  ...(process.env.NEXT_PUBLIC_BASE_PATH ? { basePath: process.env.NEXT_PUBLIC_BASE_PATH } : {}),
}

export default nextConfig
