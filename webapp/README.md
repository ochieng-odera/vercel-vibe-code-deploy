# Blog & Newsletter Platform

A full-stack, Git-backed blog and newsletter system built with Next.js 14, Prisma, Supabase Auth, Resend, and Stripe.

## Architecture

- **Frontend**: Next.js 14 App Router + Tailwind CSS — statically-rendered blog with dark theme
- **Database**: PostgreSQL via Prisma (Author, Post, Subscriber models)
- **Auth**: Supabase OAuth (GitHub) for author authentication
- **Email**: Resend API for branded, dark-themed newsletter emails
- **Payments**: Stripe subscriptions for premium paid content

## Features

- 📝 **Markdown editor** — write posts in Markdown with live preview
- 🚀 **One-click publish** — publish post + dispatch newsletter in a single action
- 📧 **Automated newsletter** — Markdown-to-HTML email with sanitised content
- 🔒 **Idempotency guard** — a post can never be emailed twice
- 💳 **Stripe subscriptions** — paid posts accessible only to premium subscribers
- 🛡️ **XSS protection** — all HTML sanitised with `sanitize-html` before rendering or emailing
- ⏱️ **Rate limiting** — authors can send at most one newsletter per day
- 📏 **Email size guard** — rejects posts larger than 100 KB to stay within email limits
- 🔕 **Unsubscribe** — every email includes a one-click unsubscribe link

## Quick Start

### 1. Install dependencies

```bash
cd webapp
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your credentials (see `.env.example` for all required keys).

### 3. Set up the database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
webapp/
├── prisma/
│   └── schema.prisma          # Author, Post, Subscriber models
├── scripts/
│   └── send-post.ts           # CLI: send a test email before publishing
├── src/
│   ├── app/
│   │   ├── page.tsx            # Blog home — post listing + subscribe form
│   │   ├── blog/[id]/page.tsx  # Individual post page
│   │   ├── author/page.tsx     # Author dashboard (create / edit / publish)
│   │   ├── payment/            # Stripe checkout, success, cancel, manage
│   │   ├── unsubscribed/       # Unsubscribe confirmation page
│   │   └── api/
│   │       ├── posts/          # CRUD + publish endpoint
│   │       ├── subscribers/    # Subscribe + unsubscribe endpoints
│   │       ├── stripe/         # Checkout, billing portal, webhook
│   │       └── auth/callback/  # Supabase OAuth callback
│   ├── components/
│   │   ├── PostEditor.tsx      # Markdown editor with live preview
│   │   ├── PublishButton.tsx   # Publish + send newsletter
│   │   ├── SubscribeForm.tsx   # Email capture form
│   │   ├── AuthButton.tsx      # Sign in / sign out via Supabase
│   │   └── Navbar.tsx          # Top navigation
│   └── lib/
│       ├── auth.ts             # Supabase session → Author lookup
│       ├── markdown.ts         # Markdown parser + email HTML builder
│       ├── sanitize.ts         # XSS sanitisation + email size validation
│       ├── rate-limit.ts       # In-memory rate limiter (1 email/day per author)
│       ├── resend.ts           # Resend client
│       ├── stripe.ts           # Stripe client
│       └── prisma.ts           # Singleton Prisma client
```

## Local Testing CLI

Send a draft post to a test email without publishing it:

```bash
npx tsx scripts/send-post.ts <post-id> your@email.com
```

The subject is prefixed with `[TEST]` so it's clearly distinguishable.

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (with pgbouncer for Supabase) |
| `DIRECT_URL` | Direct PostgreSQL URL (for Prisma migrations) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM_EMAIL` | Verified sender email address |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `NEXT_PUBLIC_APP_URL` | Full URL of the deployed app (e.g. `https://yourblog.com`) |

## Stripe Webhook Setup

In your Stripe dashboard, create a webhook pointing to:

```
https://yourdomain.com/api/stripe/webhook
```

Subscribe to these events:
- `checkout.session.completed`
- `customer.subscription.deleted`
