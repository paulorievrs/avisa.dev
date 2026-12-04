import type { APIRoute } from 'astro';
import { buildOpenApi } from '../lib/openapi';

export const GET: APIRoute = () =>
  new Response(JSON.stringify(buildOpenApi(), null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
