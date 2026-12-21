import { getClaudeConfig } from '../../server/claudeProxy.mjs';

export function GET() {
  const { configured, model } = getClaudeConfig();
  return Response.json({ configured, model });
}
