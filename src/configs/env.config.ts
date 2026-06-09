import z from 'zod';
if (process.env.NODE_ENV !== 'production') process.loadEnvFile('.env.local');

export const $env = z
  .object({
    NODE_ENV: z.enum(['production', 'development', 'test']),
    PORT: z.coerce.number().optional().default(5000),
    ORIGIN: z.string().startsWith('http'),
    COOKIE_SECRET: z.string().min(32),
  })
  .parse(process.env);
