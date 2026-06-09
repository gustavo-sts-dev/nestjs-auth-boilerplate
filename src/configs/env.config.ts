import z from 'zod';
if (process.env.NODE_ENV !== 'production') process.loadEnvFile('.env.local');

export const $env = z
  .object({
    NODE_ENV: z.enum(['production', 'development', 'test']),
    PORT: z.coerce.number().optional().default(5000),
  })
  .parse(process.env);
