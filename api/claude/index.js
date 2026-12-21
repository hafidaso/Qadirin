import { handleClaudeRequest, refuseCall } from '../../server/claudeProxy.mjs';

export const maxDuration = 60;

export async function POST(request) {
  const refused = refuseCall({
    origin: request.headers.get('origin'),
    host: request.headers.get('host'),
    ip: request.headers.get('x-forwarded-for')?.split(',')[0].trim(),
  });
  if (refused) return Response.json(refused.json, { status: refused.status });
  const body = await request.json().catch(() => null);
  const { status, json } = await handleClaudeRequest(body);
  return Response.json(json, { status });
}
