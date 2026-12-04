#!/usr/bin/env node
// Valida dist/openapi.json com @readme/openapi-parser (schema OpenAPI 3.1 +
// regras extras como operationId duplicado) e confere que cobre todo o contrato.
import { readFile } from 'node:fs/promises';
import { validate, compileErrors } from '@readme/openapi-parser';

const file = new URL('../dist/openapi.json', import.meta.url);
const spec = JSON.parse(await readFile(file, 'utf8'));

const result = await validate(structuredClone(spec), { validate: { errors: { codeFrames: false } } });
if (!result.valid) {
  console.error('openapi.json INVÁLIDO:\n' + compileErrors(result));
  process.exit(1);
}

// Todas as rotas do contrato (avisa/docs/api.md) precisam existir.
const CONTRACT = [
  'POST /numbers', 'GET /numbers', 'GET /numbers/{id}', 'GET /numbers/{id}/qr',
  'POST /numbers/{id}/reconnect', 'POST /numbers/{id}/disconnect', 'DELETE /numbers/{id}',
  'POST /messages', 'GET /messages', 'GET /messages/{id}', 'POST /messages/{id}/read', 'GET /media/{id}', 'POST /media',
  'GET /chats', 'POST /chats/read', 'POST /chats/unread',
  'GET /contacts', 'GET /contacts/{phone}', 'GET /contacts/{phone}/photo',
  'POST /checks',
  'GET /groups', 'POST /groups', 'GET /groups/{id}', 'POST /groups/{id}/participants',
  'POST /webhooks', 'GET /webhooks', 'DELETE /webhooks/{id}', 'POST /webhooks/{id}/test',
  'GET /webhooks/{id}/deliveries', 'POST /webhooks/{id}/deliveries/{delivery_id}/retry',
];
const present = new Set(
  Object.entries(spec.paths).flatMap(([path, item]) =>
    Object.keys(item).filter((k) => ['get', 'post', 'delete', 'put', 'patch'].includes(k)).map((m) => `${m.toUpperCase()} ${path}`),
  ),
);
const missing = CONTRACT.filter((r) => !present.has(r));
const extra = [...present].filter((r) => !CONTRACT.includes(r));
if (missing.length || extra.length) {
  console.error('openapi.json fora do contrato.', { missing, extra });
  process.exit(1);
}
if (spec.openapi !== '3.1.0') {
  console.error(`versão inesperada: ${spec.openapi}`);
  process.exit(1);
}
const warnings = result.warnings?.length ? ` (${result.warnings.length} avisos)` : '';
console.log(`openapi.json válido: OpenAPI ${spec.openapi}, ${present.size} operações, todas do contrato${warnings}.`);
