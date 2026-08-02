# PlacementPilot AI — Architecture & Development Standards

This document establishes the architecture, patterns, folder structures, and coding standards for **PlacementPilot AI**, an AI-powered placement preparation platform.

---

## 1. Complete Directory Structure

Below is the enterprise-grade, clean directory layout implemented for the codebase:

```
placement-pilot-ai/
├── prisma/
│   └── schema.prisma             # Prisma ORM datasource & connection settings (MySQL)
├── public/                       # Static assets (logos, illustrations)
├── src/
│   ├── app/                      # Next.js 15 App Router root
│   │   ├── (auth)/               # Authentication route group (Login, Register pages)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   ├── (dashboard)/          # Application dashboard workspace
│   │   │   ├── interview/        # Mock AI Interview portal
│   │   │   │   └── page.tsx
│   │   │   ├── jobs/             # Job parsing & matching engine
│   │   │   │   └── page.tsx
│   │   │   ├── roadmap/          # AI roadmap curator page
│   │   │   │   └── page.tsx
│   │   │   ├── resume/           # Resume parser and ATS scanner page
│   │   │   │   └── page.tsx
│   │   │   ├── tracking/         # Placement readiness tracker graphs
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx        # Dashboard shell layout (responsive sidebar, navbar)
│   │   │   └── page.tsx          # Dashboard overview page
│   │   ├── api/                  # Backend REST API Routes
│   │   │   └── v1/
│   │   │       └── health/
│   │   │           └── route.ts  # API status / health check endpoint
│   │   ├── favicon.ico
│   │   ├── globals.css           # Tailwind v4 directives, CSS variables & design tokens
│   │   └── layout.tsx            # Global HTML wrapper (imports Inter, Poppins, and provider wrappers)
│   ├── components/               # UI and Shared React Components
│   │   ├── ui/                   # Reusable atom-level UI primitives (Shadcn style)
│   │   │   ├── button.tsx        # Button variants
│   │   │   ├── card.tsx          # Card structural wrappers
│   │   │   ├── input.tsx         # Styled input elements
│   │   │   └── select.tsx        # Styled select elements
│   │   ├── shared/               # Global components (navbar, sidebar, footers)
│   │   └── dashboard/            # Page-specific modular layout components
│   ├── db/                       # Database clients & connection tools
│   │   └── client.ts             # Prisma Client connection singleton
│   ├── lib/                      # Core utility functions & third-party wrappers
│   │   ├── auth.ts               # NextAuth / Auth.js security boilerplate
│   │   ├── cloudinary.ts         # Cloudinary asset storage connector
│   │   └── utils.ts              # Global helper functions (Tailwind Merge + Clsx)
│   └── types/                    # Domain-wide TypeScript type declarations
│       └── index.d.ts            # Global namespaces
├── .env.example                  # Environment configuration template
├── eslint.config.mjs             # ESLint code syntax rules
├── next-env.d.ts                 # Next.js types compilation header
├── next.config.ts                # Next.js framework behavior configurations
├── package.json                  # Core dependencies, metadata, and build scripts
├── postcss.config.mjs            # PostCSS processing pipeline for Tailwind
└── tsconfig.json                 # Strict TypeScript configurations
```

---

## 2. Tech Stack & Dependencies

The project relies on a modern, robust, and highly-performant stack:

### Core Dependencies
- **Next.js 15+ (App Router)**: Framework for server-rendered page loading, static generation, API routes, and Server Actions.
- **React 19**: Frontend UI library utilizing Server Components by default.
- **TypeScript**: Strict type checking.
- **Prisma ORM & `@prisma/client`**: Node.js & TypeScript ORM to interact type-safely with **MySQL**.
- **Auth.js (NextAuth)**: Seamless OAuth and credentials-based authentication.
- **Cloudinary**: Cloud storage service for handling resume uploads (PDF/DOCX) and user profile assets.
- **Framer Motion**: Smooth, high-performance UI micro-animations and page transitions.
- **Lucide React**: Vector icon library.

### Development Utilities
- **class-variance-authority (CVA)**: Helps construct clean, structured style variants for component systems.
- **clsx** & **tailwind-merge**: Concatenates and resolves Tailwind styling conflicts dynamically.
- **ESLint** & **TypeScript Compiler (tsc)**: Linting and compilation safety.

---

## 3. UI Design System Tokens

Tokens are implemented in `src/app/globals.css` using Tailwind CSS v4 variables:

### Color Palette
- **Primary (`--primary`)**: `#2563EB` (Blue 600) — Represents reliability, intelligence, and professional growth.
- **Secondary (`--secondary`)**: `#7C3AED` (Violet 600) — Represents automation, AI capability, and technology.
- **Success (`--success`)**: `#10B981` (Emerald 500) — Denotes completed modules, passed checks, and high scores.
- **Warning (`--warning`)**: `#F59E0B` (Amber 500) — Denotes skill gaps or items requiring review.
- **Danger (`--danger`)**: `#EF4444` (Red 500) — Denotes ATS errors or locked interview stages.

### Typography
- **Headings & Accents**: `Poppins` — Professional, clean geometric design.
- **Body & Controls**: `Inter` — High readability sans-serif font.

### Spacing & Borders
- Spacing follows standard Tailwind metrics (rem bases, e.g. `p-4 = 1rem`).
- Border Radius: Custom scales (`none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`) mapped to CSS variables.

### Shadows
- Elevate cards using a clean shadow system: `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, and `shadow-inner`.

---

## 4. Setup Commands

Use the following commands to initialize, run, or verify the codebase:

### Install Dependencies
```bash
npm install
```

### Run Local Development Server
```bash
npm run dev
```

### Build & Compile Production Target
```bash
npm run build
```

### Type-safety Check
```bash
npx tsc --noEmit
```

### Linting Checks
```bash
npm run lint
```

---

## 5. Coding Standards & Conventions

To ensure clean code quality in a team setting, follow these rules:

### File Naming Conventions
- **Components & Layouts**: PascalCase for React components (e.g., `Button.tsx`, `Sidebar.tsx`).
- **Pages & Route Files**: Kebab-case folders with Next.js standard lowercase names for router definitions (e.g., `resume/page.tsx`, `api/v1/health/route.ts`).
- **Utility & Script Files**: Kebab-case filenames (e.g., `cloudinary.ts`, `auth-options.ts`).

### React Best Practices
1. **Server Components first**: By default, keep components as React Server Components (RSC) to minimize browser bundle weights.
2. **Client Components boundaries**: Only mark components with `"use client"` when utilizing client hooks (`useState`, `useEffect`, `usePathname`), browser APIs, or third-party visual wrappers (like Framer Motion).
3. **Props Typing**: Always define TypeScript interfaces for React Component props.

---

## 6. Development Strategies

### Reusable Component Strategy
- UI components live inside `src/components/ui/`.
- Components are designed as atomic primitives (e.g. `Button`, `Input`).
- Variants are created using `class-variance-authority (CVA)` to guarantee style safety and eliminate duplicate Tailwind classes.
- Use `React.forwardRef` to allow parent containers to query nodes directly.

### State Management Strategy
1. **URL State**: Use query parameters (`searchParams`) for sorting, searching, and filtering. This keeps actions shareable.
2. **React Context**: Use for light global states (e.g., UI theme toggles, sidebar expansions).
3. **Local Component State**: Default to `useState` inside client boundary leaves.
4. *Avoid heavy libraries like Redux* unless complex state syncing is required. For lightweight server data cache, rely on Next.js standard fetch models.

### Data Fetching Strategy
- **Server-Side Fetching**: Fetch data inside Server Pages (`src/app/(dashboard)/.../page.tsx`) using native `async/await`.
- **API Routes**: Write CRUD helpers inside `src/app/api/.../route.ts` for operations triggered by client events.
- **Server Actions**: Use Server Actions for forms and mutative calls.
- **Caching & Revalidation**: Use Next.js options (e.g. `fetch(url, { next: { revalidate: 3600 } })`) to cache data, balancing database load and fresh updates.

### Future Scalability Plan
1. **Feature-Based Nesting**: As components grow, move them out of `src/components/ui` and group them under folder boundaries matching the features (e.g., `src/components/resume/parser.tsx`).
2. **Database Migration**: Once database models (e.g. User, Resume, Match) are designed, update the Prisma schema, run `npx prisma migrate dev` to generate SQL schemas, and update the global database helper client.
3. **AI Pipeline Integration**: Integrate Gemini API client wrappers under `src/lib/gemini.ts` to feed parsed resume markdown files for analysis and return JSON tokens.
