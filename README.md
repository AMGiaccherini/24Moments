# 24Moments

> **Important notice:** this project was created entirely through
> **vibe coding** and is an unofficial copy of
> [tuadviento.com](https://tuadviento.com/).
>
> It is not the original project, is not affiliated with the original website,
> and should not be used instead of it. To use the official service, visit
> **[tuadviento.com](https://tuadviento.com/)** directly.

## A personal, shareable digital Advent calendar

24Moments turns an Advent calendar into a digital surprise:
24 doors to open day by day, each one customizable with messages, photos,
audio, videos, links, and gift vouchers.

The idea is simple: the creator prepares small personal moments, while the
recipient discovers one surprise at a time directly from their phone. The
experience is designed to be romantic, immediate, and easy to share through a
single link.

## Features

- Mosaic calendar with 24 doors and daily opening.
- Animated envelope, gift, and door covers.
- Private editor for customizing every day.
- Custom messages, photos, audio recordings, videos, and links.
- Gift vouchers with title, code, note, and validity information.
- Full preview before sharing the calendar.
- Separate editor and recipient links.
- Stable tokens that keep links valid across different devices.
- Responsive layout designed for mobile phones, including Android devices.
- Manual saving for text content and automatic media uploads.
- Visual indicator for days that already contain a surprise.

## How it works

1. The creator enters the recipient's name, their own name, and an email address.
2. The app creates a calendar and generates a private editor link and a recipient link.
3. The 24 doors are filled from the editor panel.
4. The recipient opens their link and discovers one door at a time.
5. Prepared content is displayed in a card optimized for messages, images,
   audio, video, links, and gift vouchers.

## Technical architecture

- **Next.js App Router** with server routes and React client components.
- **TypeScript** for components, APIs, and data models.
- **Supabase** for the PostgreSQL database and media storage.
- **Framer Motion** and SVG for cover and interface animations.
- Random tokens with SHA-256 hashes for lookup and AES-256-GCM encryption
  for tokens stored in the database.
- Server-side API routes to prevent exposing the service role key.
- Temporary signed URLs to protect photos, audio, and videos.
- In-memory rate limiting on calendar creation and recovery APIs.

Calendars are identified through tokens, while their content is loaded from the
database record associated with the correct calendar. Media files are not
public: the app generates signed URLs only when needed.

## Local setup

Install dependencies:

```bash
npm install
```

Configure the environment variables in a local `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
TOKEN_ENCRYPTION_KEY=
```

`TOKEN_ENCRYPTION_KEY` must be a random 32-byte hexadecimal key
(64 characters) and must never be changed after calendars have been created.

Apply `supabase/schema.sql` to the Supabase project, then start the app:

```bash
npm run dev
```

For a production build check:

```bash
npm run build
npm run start
```

## Deployment

The project can be deployed to Vercel by connecting the repository and
configuring the same environment variables used locally. Apply the Supabase
schema before deployment and keep `SUPABASE_SERVICE_ROLE_KEY` secret.

## Original project and transparency

This repository is an unofficial and unauthorized experimental project. It is
published transparently to document an implementation created entirely through
vibe coding.

The original project is:

**[https://tuadviento.com/](https://tuadviento.com/)**

For creating and sharing real calendars, use the original website.
