import type { ZodType } from 'zod';
import { AiError, callModel, type AiConfig } from './client';
import { parseJsonLoose } from './schemas';

export interface StructuredRequest<T> {
  config: AiConfig;
  system: string;
  user: string;
  schema: ZodType<T>;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
  /** Name used in error messages, e.g. "digest". */
  task: string;
}

/**
 * One call, then one repair call if the answer does not match the schema.
 * The repair shows the model its own answer and the validation errors, which
 * fixes almost every failure (a wrapped array, a stray key, a missing field).
 */
export async function runStructured<T>(request: StructuredRequest<T>): Promise<T> {
  const { config, schema, task } = request;

  const first = await callModel(config, {
    system: request.system,
    user: request.user,
    temperature: request.temperature ?? 0.2,
    maxTokens: request.maxTokens,
    signal: request.signal,
  });

  const firstParse = schema.safeParse(parseJsonLoose(first));
  if (firstParse.success) return firstParse.data;

  const problems = firstParse.error.issues
    .slice(0, 8)
    .map((issue) => `- ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');

  const repair = await callModel(config, {
    system: request.system,
    user: [
      request.user,
      '',
      '---',
      `Your previous answer did not match the required JSON schema for the ${task} task.`,
      'Validation errors:',
      problems,
      'Previous answer:',
      first.slice(0, 6000),
      '',
      'Return ONLY the corrected JSON object. No prose, no code fences.',
    ].join('\n'),
    temperature: 0,
    maxTokens: request.maxTokens,
    signal: request.signal,
  });

  const secondParse = schema.safeParse(parseJsonLoose(repair));
  if (secondParse.success) return secondParse.data;

  throw new AiError('format', `The ${task} answer did not match the schema after one repair.`);
}
