# LoreVault 📚

**Your Private World Bible** — Characters, locations, factions, timelines — with AI to fill gaps and keep everything consistent.

A beautiful, writer-friendly worldbuilding tool built for writers, D&D game masters, romance/fantasy creators, and obsessive lore enthusiasts.

![LoreVault](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20DB-green?style=flat-square&logo=supabase)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-purple?style=flat-square&logo=openai)

## ✨ Features

### World Dashboard
- Create and manage multiple worlds
- Set genre and tone for each world
- Overview of all entities and timeline events

### Rich Entity Editor
- **Characters** — The people who drive your story
- **Locations** — Places where events unfold  
- **Factions** — Groups with shared goals
- **Items** — Objects of significance

Each entity includes:
- Name and tags
- Rich description
- Custom attributes (key-value pairs)
- Secrets (hidden information)
- Plot hooks (story opportunities)
- Relationships (links to other entities)

### AI Features
- **AI Expand** — Enrich any entity with evocative descriptions, plot hooks, and secrets based on your world's tone and genre
- **Consistency Check** — Analyze your world for logical inconsistencies, timeline conflicts, and suggestions for deeper lore
- Works with or without OpenAI API key (deterministic fallbacks included)

### Timeline
- Create events with custom date labels (fits any calendar system)
- Link entities to events
- Visual timeline view
- Sort events chronologically

### Export
- Generate a polished World Bible in Markdown
- Organized by entity type
- Includes relationships, secrets, and timeline
- Ready to share or print

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- A Supabase account (free tier works)
- OpenAI API key (optional, for AI features)

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd lorevault
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration in `supabase/migrations/001_initial_schema.sql`
3. Go to **Settings > API** and copy your project URL and anon key

### 3. Configure Environment

Create a `.env.local` file:

```env
# Supabase (required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI (optional - app works without it)
OPENAI_API_KEY=your_openai_api_key
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 🏗️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS 4
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **AI**: OpenAI GPT-4o-mini
- **Icons**: Lucide React

## 📁 Project Structure

```
src/
├── app/
│   ├── (app)/              # Protected app routes
│   │   ├── dashboard/      # World list
│   │   └── worlds/
│   │       ├── new/        # Create world
│   │       └── [worldId]/
│   │           ├── characters/
│   │           ├── locations/
│   │           ├── factions/
│   │           ├── items/
│   │           ├── timeline/
│   │           ├── consistency/
│   │           ├── export/
│   │           └── settings/
│   ├── (auth)/             # Auth routes
│   │   ├── login/
│   │   └── signup/
│   ├── api/
│   │   └── ai/
│   │       ├── expand/     # AI entity expansion
│   │       └── consistency/ # AI consistency check
│   └── page.tsx            # Landing page
├── components/
│   ├── EntityDetail.tsx
│   ├── EntityEditor.tsx
│   ├── EntityList.tsx
│   └── Sidebar.tsx
├── lib/
│   ├── ai/
│   │   └── openai.ts       # AI functions
│   ├── supabase/
│   │   ├── client.ts       # Browser client
│   │   ├── server.ts       # Server client
│   │   └── middleware.ts   # Auth middleware
│   └── export.ts           # Markdown export
└── types/
    └── database.ts         # TypeScript types
```

## 🗄️ Database Schema

### Tables

- **worlds** — World metadata (name, genre, tone)
- **entities** — Characters, locations, factions, items
- **relationships** — Links between entities
- **events** — Timeline events

All tables have Row Level Security (RLS) policies ensuring users can only access their own data.

## 🔒 Privacy

LoreVault is designed as a private tool:
- All data is scoped to the authenticated user
- No public sharing or marketplace
- RLS policies prevent cross-user data access

## 🎨 Design Philosophy

- **Writer-friendly**: Clean typography, minimal distractions
- **Warm aesthetic**: Parchment-inspired color palette
- **Fast**: Server components where possible
- **Responsive**: Works on desktop and tablet

## 📄 License

MIT

---

Built with ❤️ for worldbuilders everywhere.
