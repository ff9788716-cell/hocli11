import { handleAiTutorRequest } from '../../netlify/functions/ai-tutor';

interface CfContext {
  request: Request;
  env: Record<string, string | undefined>;
}

export async function onRequest(context: CfContext): Promise<Response> {
  return handleAiTutorRequest(context.request, { env: context.env });
}
