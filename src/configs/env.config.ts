import z from 'zod';
if (process.env.NODE_ENV !== 'production') process.loadEnvFile('.env.local');

export const $env = z
  .object({
    NODE_ENV: z.enum(['production', 'development', 'test']),
    PORT: z.coerce.number().optional().default(5000),
    ORIGIN: z.string().startsWith('http'),
    COOKIE_SECRET: z.string().min(32),
    DB_USERNAME: z.string(),
    DB_PASSWORD: z.string(),
    DB_HOST: z.string(),
    DB_PORT: z.coerce.number(),
    DB_NAME: z.string(),
  })
  .parse(process.env);
