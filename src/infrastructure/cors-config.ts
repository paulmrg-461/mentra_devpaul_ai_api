import { FastifyRequest } from 'fastify';

export function parseCorsOrigins(raw: string): string[] | true {
  if (raw === '*') return true;

  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : true;
}

export function buildCorsOptions(
  origins: string[] | true,
) {
  return {
    origin: origins,
    credentials: true,
  };
}
