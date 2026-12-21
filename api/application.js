import { handleApplication, refuseCall } from '../server/claudeProxy.mjs';

export async function POST(request) {
  const origin = request.headers.get('origin');
  const refused = refuseCall({
    origin,
    host: request.headers.get('host'),
    ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim(),
  });
  if (refused) return Response.json(refused.json, { status: refused.status });
  const { status, json } = await handleApplication(await request.json().catch(() => null), origin);
  return Response.json(json, { status });
}
