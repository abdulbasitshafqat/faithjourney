import type { NextConfig } from "next";

// next-pwa does not ship TypeScript declarations for its CommonJS factory.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require('next-pwa')({
  dest: 'public',
  // Capacitor ships the static bundle inside the APK. Registering a service worker
  // there can keep stale chunks across Play Store updates and cause a blank startup.
  disable: process.env.NODE_ENV === 'development' || process.env.CAPACITOR_BUILD === 'true',
  register: false, // registered by components/providers/OfflineSupport.tsx
  skipWaiting: true,
  // Do not make every visitor download the adhan audio, share image or hadith library up front.
  publicExcludes: ['!data/hadith/**/*', '!data/cities.json', '!audio/**/*', '!og-image.png', '!icon.png'],
  buildExcludes: [/app-build-manifest\.json$/, /dynamic-css-manifest\.json$/],
  runtimeCaching: [
    { urlPattern: ({ request }: { request: Request }) => request.mode === 'navigate', handler: 'NetworkFirst', options: { cacheName: 'pages', networkTimeoutSeconds: 4, expiration: { maxEntries: 120 } } },
    { urlPattern: ({ url }: { url: URL }) => url.origin === self.location.origin && url.pathname.endsWith('.txt'), handler: 'NetworkFirst', options: { cacheName: 'page-data', networkTimeoutSeconds: 4, expiration: { maxEntries: 120 } } },
    { urlPattern: ({ url }: { url: URL }) => url.origin === self.location.origin && (url.pathname.startsWith('/data/hadith/') || url.pathname === '/data/cities.json'), handler: 'StaleWhileRevalidate', options: { cacheName: 'hadith', expiration: { maxEntries: 60 } } },
    { urlPattern: ({ url }: { url: URL }) => url.origin === self.location.origin && url.pathname.startsWith('/_next/static/'), handler: 'CacheFirst', options: { cacheName: 'static', expiration: { maxEntries: 200 } } },
  ],
});

const nextConfig: NextConfig = {
  output: 'export',
  // Keep Android production builds isolated from a concurrently running local
  // web preview, which also uses Next's default .next directory.
  distDir: process.env.CAPACITOR_BUILD === 'true' ? '.next-capacitor' : '.next',
  ...(process.env.CAPACITOR_BUILD === 'true' ? { experimental: { cpus: 1 } } : {}),
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion', 'date-fns'],
  },
};

export default withPWA(nextConfig);
