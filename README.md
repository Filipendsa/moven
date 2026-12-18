This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Configuração Administrativa e Segurança

Todas as rotas `/api/admin/*` exigem `Authorization: Bearer <access_token>` emitido pelo Supabase Auth e validado no servidor via `requireAdminAuth` (`src/shared/infrastructure/auth/adminGuard.ts`).

Para conceder acesso administrativo a contas existentes no Supabase:

1. **Via `app_metadata` (recomendado, não editável pelo usuário):** defina `app_metadata.role = "admin"` ou `app_metadata.is_admin = true` no usuário pelo Supabase Dashboard / Admin API. (`user_metadata` é ignorado por poder ser alterado pelo cliente.)
2. **Via allowlist no servidor:** defina a variável de ambiente `ADMIN_EMAILS` com os e-mails autorizados separados por vírgula (ex.: `ADMIN_EMAILS=lider@moven.org,coord@moven.org`), exigindo e-mail confirmado (`email_confirmed_at`).

### Testes de autorização

```bash
npm run test:security
```

