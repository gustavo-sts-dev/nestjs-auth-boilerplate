# Auth API

## Requisitos técnicos

### Auth

#### Registro de Usuários
1. Deve ser possível registrar usuário apenas com os campos username, email e password.
2. Deve salvar senha com um hash seguro.
3. Deve ter um ratelimit de 5 tentativas por minuto.
4. O erro de autenticação deve ser genêrico para não causar enumeração de contas.
5. Os tokens jwt devem ser retornados em cookies HTTP Only, Secure e Signed.

#### Login de Usuários
1. Deve ser possível logar usuário apenas com os campos email e password.
2. Deve ter um ratelimit de 5 tentativas por minuto.
3. O erro de autenticação deve ser genêrico para não causar enumeração de contas.
4. Os tokens jwt devem ser retornados em cookies HTTP Only, Secure e Signed.

#### Logout:
1. Deve adicionar o refresh token a uma blacklist
2. Deve limpar os cookies

#### Refresh
1. Deve invalidar refresh token antigo
2. Deve retornar novos tokens em cookies HTTP Only, Secure e Signed.

### Blacklist de Refresh tokens
1. Ao fazer logout o refreshToken deve ser salvo em Redis ou Banco de Dados.
2. Ao fazer refresh o refreshToken antigo deve ser salvo em Redis ou Banco de Dados.
3. Os refreshtokens do redis ou database devem ter um time to live (ttl) de 7 dias.

## Stack
- Language: Typescript;
- Runtime: Node;
- Framework Http: Fastify;
- Opinative Framework: Nest;
- Input/Output Validation: Zod & Nestjs-Zod;
- Content Security Policy: Helmet;
- Browser Api Access: @Fastify/Cors;
- Persistence: Pg;
- Orm: Typeorm;
- Cache: Redis;
- Sensive Data Armazenation In Client Side: @Fastify/Cookie;
- Sensive Data Armazenation In Database: Argon2id & Typeorm-Encrypted;
- RateLimit: @Nestjs/Throtttler;
- Json Web Token: Jose;
- Csrf: @Fastify/Csrf-Protection;
- Documentation: @Nestjs/Swagger

## Code Organization
- Lint: EsLint;
- Format: Prettier;