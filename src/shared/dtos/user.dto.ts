import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const userSchema = z.object({
  id: z.string(),
  username: z.string(),
  email: z.email(),
  password: z.string().min(12),
});

const createUserSchema = userSchema.pick({
  username: true,
  email: true,
  password: true,
});
type CreateUser = z.infer<typeof createUserSchema>;
class CreateUserDto extends createZodDto(createUserSchema) {}

const loginUserSchema = createUserSchema.omit({
  username: true,
});
type LoginUser = z.infer<typeof loginUserSchema>;
class LoginUserDto extends createZodDto(loginUserSchema) {}

export { createUserSchema, loginUserSchema };
export type { CreateUser, LoginUser };
export { CreateUserDto, LoginUserDto };
