import { handleSpeech, refuseCall } from '../server/claudeProxy.mjs';

export const maxDuration = 30;

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  // Listening is counted apart from the AI calls.
  const refused = refuseCall({ origin: request.headers.get('origin'), host: request.headers.get('host'), ip: `tts ${ip}` });
  if (refused) return Response.json(refused.json, { status: refused.status });
  const { status, audio, json } = await handleSpeech((await request.json().catch(() => null)) ?? {});
  return audio ? new Response(audio, { headers: { 'Content-Type': 'audio/mpeg' } }) : Response.json(json, { status });
}
