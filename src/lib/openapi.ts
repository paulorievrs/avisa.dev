/**
 * Especificação OpenAPI 3.1 da API do Avisa, derivada do contrato
 * (avisa/docs/api.md). Servida em /openapi.json e validada em
 * scripts/validate-openapi.mjs.
 */

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const nullable = (schema: Record<string, unknown>) => ({ oneOf: [schema, { type: 'null' }] });
const str = (description?: string, extra: Record<string, unknown> = {}) => ({ type: 'string', ...(description ? { description } : {}), ...extra });
const dateTime = (description?: string) => str(description, { format: 'date-time' });
const listOf = (item: string) => ({
  type: 'object',
  required: ['data', 'next_cursor'],
  properties: {
    data: { type: 'array', items: ref(item) },
    next_cursor: { type: ['string', 'null'], description: 'Cursor da próxima página; null quando acabou.' },
  },
});

const errorResponses = (...codes: number[]) =>
  Object.fromEntries(codes.map((c) => [String(c), { $ref: `#/components/responses/E${c}` }]));

const json = (schema: unknown, example?: unknown) => ({
  'application/json': { schema, ...(example !== undefined ? { example } : {}) },
});

const idParam = (name: string, prefix: string, description: string) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', pattern: `^${prefix}` },
});

const paginationParams = [{ $ref: '#/components/parameters/limit' }, { $ref: '#/components/parameters/cursor' }];

const exampleMessage = {
  id: 'msg_3n9x0a7q',
  number_id: 'num_8f2k1c9d',
  direction: 'out',
  chat: { type: 'contact', id: 'ctc_1b6m2p4r', phone: '5531999999999', name: null },
  from_phone: '5531988887777',
  type: 'text',
  text: 'Oi! Seu pedido saiu para entrega.',
  media: null,
  location: null,
  reply_to: null,
  status: 'queued',
  error: null,
  sent_at: null,
  created_at: '2026-12-04T15:02:11Z',
};

const exampleNumber = {
  id: 'num_8f2k1c9d',
  name: 'Loja',
  phone: '5531988887777',
  status: 'connected',
  plan: 'monthly',
  billing_status: 'active',
  trial: null,
  connected_at: '2026-12-04T15:01:02Z',
  created_at: '2026-12-04T15:00:00Z',
};

const EVENTS = [
  'message.received',
  'message.sent',
  'message.delivered',
  'message.read',
  'message.failed',
  'number.connected',
  'number.disconnected',
  'number.qr_updated',
  'webhook.test',
];

const ERROR_CODES: Array<[number, string, string]> = [
  [401, 'unauthorized', 'Chave ausente, inválida ou revogada.'],
  [403, 'forbidden', 'A chave não tem acesso a este recurso.'],
  [404, 'not_found', 'O recurso não existe.'],
  [409, 'number_not_connected', 'O número não está conectado (ou number_limit: limite de números atingido).'],
  [402, 'payment_required', 'Sem plano ativo (ou trial_limit: teste grátis acabou).'],
  [422, 'validation_error', 'Corpo ou parâmetros inválidos (ou invalid_phone).'],
  [429, 'rate_limited', 'Limite de envio por número atingido. Veja Retry-After.'],
  [500, 'internal_error', 'Erro interno.'],
  [502, 'provider_error', 'O WhatsApp recusou ou não respondeu.'],
];

const mediaUrl = (withCaption: boolean, extra: Record<string, unknown> = {}) => ({
  type: 'object',
  description: 'Informe `url` (arquivo público) ou `media_id` (arquivo enviado antes por POST /media).',
  oneOf: [{ required: ['url'] }, { required: ['media_id'] }],
  additionalProperties: false,
  properties: {
    url: str('URL pública (HTTPS) do arquivo.', { format: 'uri' }),
    media_id: str('Id de uma mídia enviada por POST /media (med_...).'),
    ...(withCaption ? { caption: str('Legenda.') } : {}),
    ...extra,
  },
});

const sendVariant = (field: string, schema: unknown, description: string) => ({
  title: field,
  description,
  allOf: [
    ref('SendMessageCommon'),
    { type: 'object', required: [field], properties: { [field]: schema } },
  ],
});

export function buildOpenApi() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Avisa API',
      version: '1.0.0',
      summary: 'API de WhatsApp para quem cria sistemas com IA.',
      description:
        'API não oficial de WhatsApp (conecta como o WhatsApp Web). JSON em UTF-8, snake_case, IDs com prefixo, telefone só com dígitos e DDI. Documentação: https://avisa.dev/docs',
      contact: { name: 'Avisa', url: 'https://avisa.dev' },
    },
    externalDocs: { description: 'Documentação', url: 'https://avisa.dev/docs' },
    servers: [{ url: 'https://api.avisa.dev/v1' }],
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Numbers', description: 'Números de WhatsApp conectados' },
      { name: 'Messages', description: 'Envio e histórico de mensagens' },
      { name: 'Chats', description: 'Conversas: lista agrupada, não lidas, marcar como lida' },
      { name: 'Media', description: 'Arquivos de mídia' },
      { name: 'Contacts', description: 'Contatos' },
      { name: 'Checks', description: 'Verificar se telefones têm WhatsApp' },
      { name: 'Groups', description: 'Grupos' },
      { name: 'Webhooks', description: 'Webhooks e log de entregas' },
    ],
    paths: {
      '/numbers': {
        post: {
          tags: ['Numbers'],
          operationId: 'createNumber',
          summary: 'Criar número',
          description: 'Cria o número e devolve o QR code (ou o código de pareamento, quando `pairing_phone` é enviado).',
          requestBody: {
            required: false,
            content: json(ref('CreateNumberRequest'), { name: 'Loja' }),
          },
          responses: {
            '201': { description: 'Número criado.', content: json(ref('NumberWithQr')) },
            ...errorResponses(401, 403, 409, 422, 500),
          },
        },
        get: {
          tags: ['Numbers'],
          operationId: 'listNumbers',
          summary: 'Listar números',
          parameters: paginationParams,
          responses: {
            '200': { description: 'Lista de números.', content: json(listOf('Number')) },
            ...errorResponses(401, 500),
          },
        },
      },
      '/numbers/{id}': {
        parameters: [idParam('id', 'num_', 'Id do número.')],
        get: {
          tags: ['Numbers'],
          operationId: 'getNumber',
          summary: 'Obter número',
          responses: {
            '200': { description: 'Número.', content: json(ref('Number'), exampleNumber) },
            ...errorResponses(401, 403, 404),
          },
        },
        delete: {
          tags: ['Numbers'],
          operationId: 'deleteNumber',
          summary: 'Remover número',
          description: 'Remove o número da conta e cancela a cobrança dele.',
          responses: {
            '204': { description: 'Removido.' },
            ...errorResponses(401, 403, 404),
          },
        },
      },
      '/numbers/{id}/qr': {
        parameters: [idParam('id', 'num_', 'Id do número.')],
        get: {
          tags: ['Numbers'],
          operationId: 'getNumberQr',
          summary: 'Obter QR code',
          responses: {
            '200': { description: 'QR atual.', content: json(ref('QrResponse')) },
            ...errorResponses(401, 403, 404),
          },
        },
      },
      '/numbers/{id}/reconnect': {
        parameters: [idParam('id', 'num_', 'Id do número.')],
        post: {
          tags: ['Numbers'],
          operationId: 'reconnectNumber',
          summary: 'Reconectar',
          description: 'Gera um novo QR code.',
          responses: {
            '200': { description: 'Novo QR.', content: json(ref('QrResponse')) },
            ...errorResponses(401, 402, 403, 404, 502),
          },
        },
      },
      '/numbers/{id}/disconnect': {
        parameters: [idParam('id', 'num_', 'Id do número.')],
        post: {
          tags: ['Numbers'],
          operationId: 'disconnectNumber',
          summary: 'Desconectar',
          description: 'Desloga do WhatsApp e mantém o número na conta.',
          responses: {
            '200': { description: 'Número desconectado.', content: json(ref('Number')) },
            ...errorResponses(401, 403, 404, 502),
          },
        },
      },
      '/messages': {
        post: {
          tags: ['Messages'],
          operationId: 'sendMessage',
          summary: 'Enviar mensagem',
          description:
            'Envia um tipo de mensagem por chamada. O tipo é escolhido pelo campo presente: text, image, video, audio, document, location, contact, poll ou reaction.',
          parameters: [
            {
              name: 'Idempotency-Key',
              in: 'header',
              required: false,
              description: 'Repetir a chamada com a mesma chave em até 24 h devolve a mesma mensagem sem reenviar.',
              schema: { type: 'string', maxLength: 255 },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: ref('SendMessageRequest'),
                examples: {
                  text: { value: { to: '5531999999999', text: 'Oi!' } },
                  image: { value: { to: '5531999999999', image: { url: 'https://exemplo.com/a.jpg', caption: 'Legenda' } } },
                  poll: { value: { to: 'grp_5t7y9u1i', poll: { question: 'Qual?', options: ['A', 'B'], multiple: false } } },
                },
              },
            },
          },
          responses: {
            '201': {
              description: 'Mensagem criada.',
              headers: { 'RateLimit-Remaining': { $ref: '#/components/headers/RateLimitRemaining' } },
              content: json(ref('Message'), exampleMessage),
            },
            ...errorResponses(401, 402, 403, 409, 422, 429, 500, 502),
          },
        },
        get: {
          tags: ['Messages'],
          operationId: 'listMessages',
          summary: 'Listar mensagens',
          description: 'Histórico de mensagens, das mais novas para as mais antigas, com busca no texto.',
          parameters: [
            { name: 'number_id', in: 'query', schema: { type: 'string' } },
            { name: 'contact', in: 'query', description: 'Telefone do contato ou id do grupo (grp_...).', schema: { type: 'string' } },
            { name: 'chat', in: 'query', description: 'jid da conversa (ex.: 5531999999999@s.whatsapp.net), como vem em GET /chats.', schema: { type: 'string' } },
            { name: 'direction', in: 'query', schema: { type: 'string', enum: ['in', 'out'] } },
            { name: 'status', in: 'query', schema: ref('MessageStatus') },
            { name: 'q', in: 'query', description: 'Busca no texto.', schema: { type: 'string' } },
            { name: 'since', in: 'query', schema: { type: 'string', format: 'date-time' } },
            { name: 'until', in: 'query', schema: { type: 'string', format: 'date-time' } },
            ...paginationParams,
          ],
          responses: {
            '200': { description: 'Lista de mensagens.', content: json(listOf('Message')) },
            ...errorResponses(401, 422),
          },
        },
      },
      '/messages/{id}': {
        parameters: [idParam('id', 'msg_', 'Id da mensagem.')],
        get: {
          tags: ['Messages'],
          operationId: 'getMessage',
          summary: 'Obter mensagem',
          responses: {
            '200': { description: 'Mensagem.', content: json(ref('Message'), exampleMessage) },
            ...errorResponses(401, 403, 404),
          },
        },
      },
      '/messages/{id}/read': {
        parameters: [idParam('id', 'msg_', 'Id da mensagem.')],
        post: {
          tags: ['Messages'],
          operationId: 'markMessageRead',
          summary: 'Marcar como lida',
          responses: {
            '200': { description: 'Mensagem marcada como lida.', content: json(ref('Message')) },
            ...errorResponses(401, 403, 404, 409, 502),
          },
        },
      },
      '/chats': {
        get: {
          tags: ['Chats'],
          operationId: 'listChats',
          summary: 'Listar conversas',
          description: 'Conversas agrupadas por número e contato/grupo, da mais recente para a mais antiga, com última mensagem e total de não lidas.',
          parameters: [
            { name: 'number_id', in: 'query', schema: { type: 'string' } },
            { name: 'filter', in: 'query', description: 'unread: só não lidas.', schema: { type: 'string', enum: ['unread'] } },
            { name: 'q', in: 'query', description: 'Nome ou parte do telefone.', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 200, default: 100 } },
          ],
          responses: {
            '200': { description: 'Conversas.', content: json({ type: 'object', properties: { data: { type: 'array', items: {
  type: 'object',
  properties: {
    number_id: { type: 'string' },
    jid: { type: 'string', description: 'Id da conversa no WhatsApp.' },
    type: { type: 'string', enum: ['contact', 'group'] },
    group_id: { type: ['string', 'null'] },
    phone: { type: ['string', 'null'] },
    name: { type: ['string', 'null'] },
    photo_url: { type: ['string', 'null'] },
    unread_count: { type: 'integer' },
    marked_unread: { type: 'boolean' },
    read_at: { type: ['string', 'null'], format: 'date-time' },
    last_at: { type: 'string', format: 'date-time' },
    last_message: { anyOf: [ref('Message'), { type: 'null' }] },
  },
} } } }) },
            ...errorResponses(401),
          },
        },
      },
      '/chats/read': {
        post: {
          tags: ['Chats'],
          operationId: 'markChatRead',
          summary: 'Marcar conversa como lida',
          description: 'Zera as não lidas e envia a confirmação de leitura ao WhatsApp.',
          requestBody: { required: true, content: json({ type: 'object', required: ['number_id', 'jid'], properties: { number_id: { type: 'string' }, jid: { type: 'string' } } }) },
          responses: { '200': { description: 'Conversa lida.', content: json({ type: 'object', properties: { number_id: { type: 'string' }, jid: { type: 'string' }, read: { type: 'boolean' }, at: { type: 'string', format: 'date-time' } } }) }, ...errorResponses(401, 403, 404, 422) },
        },
      },
      '/chats/unread': {
        post: {
          tags: ['Chats'],
          operationId: 'markChatUnread',
          summary: 'Marcar conversa como não lida',
          description: 'Marca só no Avisa; o contato não é avisado.',
          requestBody: { required: true, content: json({ type: 'object', required: ['number_id', 'jid'], properties: { number_id: { type: 'string' }, jid: { type: 'string' } } }) },
          responses: { '200': { description: 'Conversa marcada.', content: json({ type: 'object', properties: { number_id: { type: 'string' }, jid: { type: 'string' }, read: { type: 'boolean' }, at: { type: 'string', format: 'date-time' } } }) }, ...errorResponses(401, 403, 404, 422) },
        },
      },
      '/media': {
        post: {
          tags: ['Media'],
          operationId: 'uploadMedia',
          summary: 'Enviar arquivo (upload)',
          description: 'Sobe um arquivo de até 16 MB. Use o id devolvido em image/video/audio/document.media_id no POST /messages.',
          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: { type: 'object', required: ['file', 'number_id'], properties: { file: { type: 'string', format: 'binary' }, number_id: { type: 'string' } } },
              },
            },
          },
          responses: {
            '201': {
              description: 'Arquivo guardado.',
              content: json({ type: 'object', properties: { id: { type: 'string' }, url: { type: 'string', format: 'uri' }, mime_type: { type: 'string' }, filename: { type: 'string' }, size: { type: 'integer' } } }),
            },
            ...errorResponses(401, 403, 404, 422),
          },
        },
      },
      '/media/{id}': {
        parameters: [idParam('id', 'med_', 'Id da mídia.')],
        get: {
          tags: ['Media'],
          operationId: 'getMedia',
          summary: 'Baixar mídia',
          description: 'Devolve o arquivo (binário) com autenticação.',
          responses: {
            '200': {
              description: 'Arquivo.',
              content: { 'application/octet-stream': { schema: { type: 'string', contentMediaType: 'application/octet-stream' } } },
            },
            ...errorResponses(401, 403, 404),
          },
        },
      },
      '/contacts': {
        get: {
          tags: ['Contacts'],
          operationId: 'listContacts',
          summary: 'Listar contatos',
          parameters: [
            { name: 'number_id', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', description: 'Busca por nome ou telefone.', schema: { type: 'string' } },
            ...paginationParams,
          ],
          responses: {
            '200': { description: 'Lista de contatos.', content: json(listOf('Contact')) },
            ...errorResponses(401),
          },
        },
      },
      '/contacts/{phone}': {
        parameters: [
          { name: 'phone', in: 'path', required: true, schema: { type: 'string' }, description: 'Telefone com DDI.' },
          { name: 'number_id', in: 'query', required: false, schema: { type: 'string' } },
        ],
        get: {
          tags: ['Contacts'],
          operationId: 'getContact',
          summary: 'Obter contato',
          responses: {
            '200': { description: 'Contato.', content: json(ref('Contact')) },
            ...errorResponses(401, 404, 422),
          },
        },
      },
      '/contacts/{phone}/photo': {
        parameters: [{ name: 'phone', in: 'path', required: true, schema: { type: 'string' }, description: 'Telefone com DDI.' }],
        get: {
          tags: ['Contacts'],
          operationId: 'getContactPhoto',
          summary: 'Foto de perfil',
          responses: {
            '200': {
              description: 'URL da foto (ou null).',
              content: json({ type: 'object', required: ['url'], properties: { url: { type: ['string', 'null'], format: 'uri' } } }),
            },
            ...errorResponses(401, 409, 422, 502),
          },
        },
      },
      '/checks': {
        post: {
          tags: ['Checks'],
          operationId: 'checkPhones',
          summary: 'Verificar telefones',
          requestBody: {
            required: true,
            content: json(ref('CheckRequest'), { phones: ['5531999999999'] }),
          },
          responses: {
            '200': {
              description: 'Resultado por telefone.',
              content: json({
                type: 'object',
                required: ['data'],
                properties: { data: { type: 'array', items: ref('CheckResult') } },
              }),
            },
            ...errorResponses(401, 402, 409, 422, 429, 502),
          },
        },
      },
      '/groups': {
        get: {
          tags: ['Groups'],
          operationId: 'listGroups',
          summary: 'Listar grupos',
          parameters: [{ name: 'number_id', in: 'query', schema: { type: 'string' } }, ...paginationParams],
          responses: {
            '200': { description: 'Lista de grupos.', content: json(listOf('Group')) },
            ...errorResponses(401),
          },
        },
        post: {
          tags: ['Groups'],
          operationId: 'createGroup',
          summary: 'Criar grupo',
          requestBody: {
            required: true,
            content: json(ref('CreateGroupRequest'), { name: 'Equipe Loja', participants: ['5531999999999'] }),
          },
          responses: {
            '201': { description: 'Grupo criado.', content: json(ref('Group')) },
            ...errorResponses(401, 402, 409, 422, 502),
          },
        },
      },
      '/groups/{id}': {
        parameters: [idParam('id', 'grp_', 'Id do grupo.')],
        get: {
          tags: ['Groups'],
          operationId: 'getGroup',
          summary: 'Obter grupo',
          description: 'Inclui `participants`.',
          responses: {
            '200': { description: 'Grupo com participantes.', content: json(ref('Group')) },
            ...errorResponses(401, 404),
          },
        },
      },
      '/groups/{id}/participants': {
        parameters: [idParam('id', 'grp_', 'Id do grupo.')],
        post: {
          tags: ['Groups'],
          operationId: 'updateGroupParticipants',
          summary: 'Adicionar e remover participantes',
          requestBody: {
            required: true,
            content: json(ref('UpdateParticipantsRequest'), { add: ['5531955554444'], remove: ['5531977776666'] }),
          },
          responses: {
            '200': { description: 'Grupo atualizado.', content: json(ref('Group')) },
            ...errorResponses(401, 403, 404, 409, 422, 502),
          },
        },
      },
      '/webhooks': {
        post: {
          tags: ['Webhooks'],
          operationId: 'createWebhook',
          summary: 'Criar webhook',
          requestBody: {
            required: true,
            content: json(ref('CreateWebhookRequest'), { url: 'https://meusistema.com/webhooks/avisa', events: ['message.received'] }),
          },
          responses: {
            '201': { description: 'Webhook criado. O `secret` só aparece aqui.', content: json(ref('WebhookWithSecret')) },
            ...errorResponses(401, 422),
          },
        },
        get: {
          tags: ['Webhooks'],
          operationId: 'listWebhooks',
          summary: 'Listar webhooks',
          parameters: paginationParams,
          responses: {
            '200': { description: 'Lista de webhooks.', content: json(listOf('Webhook')) },
            ...errorResponses(401),
          },
        },
      },
      '/webhooks/{id}': {
        parameters: [idParam('id', 'whk_', 'Id do webhook.')],
        delete: {
          tags: ['Webhooks'],
          operationId: 'deleteWebhook',
          summary: 'Remover webhook',
          responses: {
            '204': { description: 'Removido.' },
            ...errorResponses(401, 404),
          },
        },
      },
      '/webhooks/{id}/test': {
        parameters: [idParam('id', 'whk_', 'Id do webhook.')],
        post: {
          tags: ['Webhooks'],
          operationId: 'testWebhook',
          summary: 'Testar webhook',
          description: 'Envia um evento `webhook.test` assinado e devolve a resposta do seu servidor.',
          responses: {
            '200': { description: 'Resultado do teste.', content: json(ref('WebhookTestResult'), { status_code: 200, duration_ms: 184, body: 'ok' }) },
            ...errorResponses(401, 404),
          },
        },
      },
      '/webhooks/{id}/deliveries': {
        parameters: [idParam('id', 'whk_', 'Id do webhook.')],
        get: {
          tags: ['Webhooks'],
          operationId: 'listWebhookDeliveries',
          summary: 'Log de entregas',
          parameters: paginationParams,
          responses: {
            '200': { description: 'Entregas.', content: json(listOf('WebhookDelivery')) },
            ...errorResponses(401, 404),
          },
        },
      },
      '/webhooks/{id}/deliveries/{delivery_id}/retry': {
        parameters: [
          idParam('id', 'whk_', 'Id do webhook.'),
          { name: 'delivery_id', in: 'path', required: true, schema: { type: 'string' }, description: 'Id da entrega.' },
        ],
        post: {
          tags: ['Webhooks'],
          operationId: 'retryWebhookDelivery',
          summary: 'Reenviar entrega',
          responses: {
            '200': { description: 'Entrega reenviada.', content: json(ref('WebhookDelivery')) },
            ...errorResponses(401, 404),
          },
        },
      },
    },
    webhooks: {
      event: {
        post: {
          summary: 'Evento enviado para a URL do seu webhook',
          description:
            'Assinado no cabeçalho Avisa-Signature: t=<unix>,v1=<hex hmac_sha256(secret, "<t>.<corpo>")>. Responda 2xx em até 10 s. Retentativas: 1 min, 5 min, 30 min, 2 h, 6 h, 24 h.',
          parameters: [
            {
              name: 'Avisa-Signature',
              in: 'header',
              required: true,
              schema: { type: 'string', pattern: '^t=\\d+,v1=[0-9a-f]{64}$' },
            },
          ],
          requestBody: { required: true, content: json(ref('WebhookEvent')) },
          responses: { '200': { description: 'Recebido.' } },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'av_live_<32>', description: 'Chave de API: Authorization: Bearer av_live_...' },
      },
      parameters: {
        limit: { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
        cursor: { name: 'cursor', in: 'query', required: false, schema: { type: 'string' } },
      },
      headers: {
        RateLimitRemaining: { description: 'Envios restantes na janela atual.', schema: { type: 'integer' } },
        RetryAfter: { description: 'Segundos até poder tentar de novo.', schema: { type: 'integer' } },
      },
      responses: Object.fromEntries(
        ERROR_CODES.map(([status, code, description]) => [
          `E${status}`,
          {
            description,
            ...(status === 429 ? { headers: { 'Retry-After': { $ref: '#/components/headers/RetryAfter' } } } : {}),
            content: json(ref('Error'), {
              error: { code, message: description, docs_url: `https://avisa.dev/docs/errors#${code}` },
            }),
          },
        ]),
      ),
      schemas: {
        Error: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message', 'docs_url'],
              properties: {
                code: {
                  type: 'string',
                  enum: [
                    'unauthorized',
                    'forbidden',
                    'not_found',
                    'validation_error',
                    'invalid_phone',
                    'number_not_connected',
                    'number_limit',
                    'payment_required',
                    'trial_limit',
                    'rate_limited',
                    'provider_error',
                    'internal_error',
                  ],
                },
                message: str('Mensagem em português.'),
                docs_url: str('Link para a explicação do erro.', { format: 'uri' }),
              },
            },
          },
        },
        Phone: str('Telefone só com dígitos e DDI. Aceita também formatado (+55 (31) 99999-9999).', { examples: ['5531999999999'] }),
        Trial: {
          type: 'object',
          required: ['ends_at', 'messages_used', 'messages_limit'],
          properties: {
            ends_at: dateTime(),
            messages_used: { type: 'integer', minimum: 0 },
            messages_limit: { type: 'integer', minimum: 0 },
          },
        },
        Number: {
          type: 'object',
          required: ['id', 'name', 'phone', 'status', 'plan', 'billing_status', 'trial', 'connected_at', 'created_at'],
          properties: {
            id: str('Id com prefixo num_.', { pattern: '^num_' }),
            name: { type: 'string' },
            phone: { type: ['string', 'null'] },
            status: { type: 'string', enum: ['connecting', 'connected', 'disconnected'] },
            plan: { type: 'string', enum: ['trial', 'monthly', 'yearly', 'none'] },
            billing_status: { type: 'string', enum: ['trialing', 'active', 'past_due', 'canceled'] },
            trial: nullable(ref('Trial')),
            connected_at: { type: ['string', 'null'], format: 'date-time' },
            created_at: dateTime(),
          },
        },
        Qr: {
          type: 'object',
          required: ['base64', 'code'],
          properties: {
            base64: str('Imagem PNG em data URL.', { examples: ['data:image/png;base64,iVBORw0...'] }),
            code: str('Conteúdo do QR.'),
          },
        },
        NumberWithQr: {
          allOf: [
            ref('Number'),
            {
              type: 'object',
              properties: {
                qr: nullable(ref('Qr')),
                pairing_code: { type: ['string', 'null'] },
              },
            },
          ],
        },
        QrResponse: {
          type: 'object',
          required: ['status', 'qr', 'pairing_code'],
          properties: {
            status: { type: 'string', enum: ['connecting', 'connected', 'disconnected'] },
            qr: nullable(ref('Qr')),
            pairing_code: { type: ['string', 'null'] },
          },
        },
        CreateNumberRequest: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: 'string', examples: ['Loja'] },
            pairing_phone: { ...ref('Phone'), description: 'Para conectar por código de pareamento em vez de QR.' },
          },
        },
        MessageStatus: { type: 'string', enum: ['queued', 'sent', 'delivered', 'read', 'failed', 'received'] },
        Media: {
          type: 'object',
          required: ['id', 'url', 'mime_type', 'filename', 'size'],
          properties: {
            id: str('Id com prefixo med_.', { pattern: '^med_' }),
            url: str('URL assinada, válida por 1 hora.', { format: 'uri' }),
            mime_type: { type: 'string' },
            filename: { type: ['string', 'null'] },
            size: { type: ['integer', 'null'] },
          },
        },
        Location: {
          type: 'object',
          required: ['latitude', 'longitude'],
          properties: {
            latitude: { type: 'number', minimum: -90, maximum: 90 },
            longitude: { type: 'number', minimum: -180, maximum: 180 },
            name: { type: 'string' },
            address: { type: 'string' },
          },
        },
        Message: {
          type: 'object',
          required: ['id', 'number_id', 'direction', 'chat', 'from_phone', 'type', 'text', 'media', 'location', 'reply_to', 'status', 'error', 'sent_at', 'created_at'],
          properties: {
            id: str('Id com prefixo msg_.', { pattern: '^msg_' }),
            number_id: { type: 'string' },
            direction: { type: 'string', enum: ['in', 'out'] },
            chat: {
              type: 'object',
              required: ['type', 'id', 'phone', 'name'],
              properties: {
                type: { type: 'string', enum: ['contact', 'group'] },
                id: { type: 'string' },
                phone: { type: ['string', 'null'] },
                name: { type: ['string', 'null'] },
              },
            },
            from_phone: { type: 'string' },
            type: {
              type: 'string',
              enum: ['text', 'image', 'video', 'audio', 'document', 'location', 'contact', 'poll', 'reaction', 'sticker', 'unknown'],
            },
            text: { type: ['string', 'null'] },
            media: nullable(ref('Media')),
            location: nullable(ref('Location')),
            reply_to: { type: ['string', 'null'] },
            status: ref('MessageStatus'),
            error: {
              oneOf: [
                { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' } } },
                { type: 'null' },
              ],
            },
            sent_at: { type: ['string', 'null'], format: 'date-time' },
            created_at: dateTime(),
          },
        },
        SendMessageCommon: {
          type: 'object',
          required: ['to'],
          properties: {
            to: str('Telefone com DDI ou id de grupo (grp_...).', { examples: ['5531999999999'] }),
            from: str('Id do número que envia (num_...). Opcional com um número só na conta.'),
            reply_to: str('Id da mensagem respondida (msg_...).'),
            delay_ms: { type: 'integer', minimum: 0, maximum: 10000, description: 'Mostra "digitando..." antes de enviar.' },
          },
        },
        SendMessageRequest: {
          description: 'Um tipo por chamada: envie exatamente um dos campos de conteúdo.',
          oneOf: [
            sendVariant('text', { type: 'string', minLength: 1 }, 'Texto.'),
            sendVariant('image', mediaUrl(true), 'Imagem.'),
            sendVariant('video', mediaUrl(true), 'Vídeo.'),
            sendVariant('audio', mediaUrl(false), 'Áudio, entregue como mensagem de voz (PTT).'),
            sendVariant('document', mediaUrl(true, { filename: { type: 'string' } }), 'Documento.'),
            sendVariant('location', ref('Location'), 'Localização.'),
            sendVariant(
              'contact',
              { type: 'object', required: ['name', 'phone'], properties: { name: { type: 'string' }, phone: ref('Phone') } },
              'Cartão de contato.',
            ),
            sendVariant(
              'poll',
              {
                type: 'object',
                required: ['question', 'options'],
                properties: {
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' }, minItems: 2 },
                  multiple: { type: 'boolean', default: false },
                },
              },
              'Enquete.',
            ),
            sendVariant(
              'reaction',
              {
                type: 'object',
                required: ['message_id', 'emoji'],
                properties: { message_id: str('Id da mensagem (msg_...).'), emoji: { type: 'string' } },
              },
              'Reação a uma mensagem.',
            ),
          ],
        },
        Contact: {
          type: 'object',
          required: ['id', 'number_id', 'phone', 'name', 'push_name', 'photo_url', 'last_message_at'],
          properties: {
            id: str('Id com prefixo ctc_.', { pattern: '^ctc_' }),
            number_id: { type: 'string' },
            phone: { type: 'string' },
            name: { type: ['string', 'null'] },
            push_name: { type: ['string', 'null'] },
            photo_url: { type: ['string', 'null'] },
            last_message_at: { type: ['string', 'null'], format: 'date-time' },
          },
        },
        CheckRequest: {
          type: 'object',
          required: ['phones'],
          properties: {
            phones: { type: 'array', items: ref('Phone'), minItems: 1, maxItems: 50 },
            from: { type: 'string' },
          },
        },
        CheckResult: {
          type: 'object',
          required: ['phone', 'exists', 'whatsapp_id'],
          properties: {
            phone: { type: 'string' },
            exists: { type: 'boolean' },
            whatsapp_id: { type: ['string', 'null'] },
          },
        },
        Group: {
          type: 'object',
          required: ['id', 'number_id', 'name', 'participants_count'],
          properties: {
            id: str('Id com prefixo grp_.', { pattern: '^grp_' }),
            number_id: { type: 'string' },
            name: { type: 'string' },
            participants_count: { type: 'integer', minimum: 0 },
            participants: {
              type: 'array',
              items: { type: 'object', required: ['phone', 'admin'], properties: { phone: { type: 'string' }, admin: { type: 'boolean' } } },
            },
          },
        },
        CreateGroupRequest: {
          type: 'object',
          required: ['name', 'participants'],
          properties: {
            name: { type: 'string' },
            participants: { type: 'array', items: ref('Phone'), minItems: 1 },
            from: { type: 'string' },
          },
        },
        UpdateParticipantsRequest: {
          type: 'object',
          minProperties: 1,
          properties: {
            add: { type: 'array', items: ref('Phone') },
            remove: { type: 'array', items: ref('Phone') },
          },
        },
        WebhookEventType: { type: 'string', enum: EVENTS },
        Webhook: {
          type: 'object',
          required: ['id', 'url', 'events', 'number_id', 'created_at'],
          properties: {
            id: str('Id com prefixo whk_.', { pattern: '^whk_' }),
            url: { type: 'string', format: 'uri' },
            events: { type: 'array', items: ref('WebhookEventType') },
            number_id: { type: ['string', 'null'] },
            created_at: dateTime(),
          },
        },
        WebhookWithSecret: {
          allOf: [
            ref('Webhook'),
            { type: 'object', required: ['secret'], properties: { secret: str('Segredo da assinatura. Só aparece na criação.') } },
          ],
        },
        CreateWebhookRequest: {
          type: 'object',
          required: ['url'],
          properties: {
            url: { type: 'string', format: 'uri' },
            events: { type: 'array', items: ref('WebhookEventType'), description: 'Padrão: todos.' },
            number_id: { type: 'string' },
          },
        },
        WebhookTestResult: {
          type: 'object',
          required: ['status_code', 'duration_ms', 'body'],
          properties: {
            status_code: { type: ['integer', 'null'] },
            duration_ms: { type: 'integer' },
            body: { type: ['string', 'null'] },
          },
        },
        WebhookDelivery: {
          type: 'object',
          required: ['id', 'event', 'status_code', 'attempts', 'delivered_at', 'next_retry_at', 'created_at'],
          properties: {
            id: { type: 'string' },
            event: ref('WebhookEventType'),
            status_code: { type: ['integer', 'null'] },
            attempts: { type: 'integer', minimum: 0 },
            delivered_at: { type: ['string', 'null'], format: 'date-time' },
            next_retry_at: { type: ['string', 'null'], format: 'date-time' },
            created_at: dateTime(),
          },
        },
        WebhookEvent: {
          type: 'object',
          required: ['id', 'type', 'created_at', 'data'],
          properties: {
            id: str('Id do evento (evt_...). Igual em retentativas.', { pattern: '^evt_' }),
            type: ref('WebhookEventType'),
            created_at: dateTime(),
            data: { anyOf: [ref('Message'), ref('Number'), { type: 'object' }] },
          },
        },
      },
    },
  };
}
