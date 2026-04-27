import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

export function addRequestIdPlugin(fastify: FastifyInstance) {
  fastify.addHook('onRequest', (request: FastifyRequest, _reply: FastifyReply, done) => {
    const requestId = generateRequestId();
    request.id = requestId;
    fastify.log.info({ requestId, method: request.method, url: request.url }, 'Request started');
    done();
  });

  fastify.addHook('onResponse', (request: FastifyRequest, reply: FastifyReply, done) => {
    fastify.log.info(
      { requestId: request.id, statusCode: reply.statusCode, responseTime: reply.elapsedTime },
      'Request completed',
    );
    done();
  });
}

function generateRequestId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `req-${timestamp}-${randomPart}`;
}
