import { demoGate } from './server/demo-auth.js';

export const config = {
  runtime: 'nodejs',
  matcher: '/:path*',
};

export default async function middleware(request) {
  const response = await demoGate(request, process.env);
  if (response) return response;

  // Vercel's continuation header forwards the request to the static app.
  return new Response(null, {
    headers: {
      'x-middleware-next': '1',
      'Cache-Control': 'private, no-store',
    },
  });
}
