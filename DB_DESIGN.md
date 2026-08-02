# PlacementPilot AI — Database Architecture & Design Guide

This document describes the database design, schema layout, relationships, indexes, and best practices for Sprint 2 of the **PlacementPilot AI** database platform.

---

## 1. Entity Relationship (ER) Diagram

The diagram below represents the core database entities (`users`, `profiles`, `skills`, and the explicit join table `profile_skills`) and their relationships.

```mermaid
erDiagram
    users {
        String id PK
        String email UK
        String name "Nullable"
        String password "Nullable"
        Enum role "STUDENT | ADMIN | RECRUITER"
        DateTime createdAt
        DateTime updatedAt
    }

    profiles {
        String id PK
        String userId FK, UK
        String avatarUrl "Nullable"
        String resumeUrl "Nullable"
        String bio "Nullable (Text)"
        String stream "Nullable"
        Int graduationYear "Nullable"
        DateTime createdAt
        DateTime updatedAt
    }

    skills {
        String id PK
        String name UK
        DateTime createdAt
        DateTime updatedAt
    }

    profile_skills {
        String profileId PK, FK
        String skillId PK, FK
        Enum proficiency "BEGINNER | INTERMEDIATE | ADVANCED | EXPERT"
        DateTime createdAt
    }

    users ||--o| profiles : "one-to-one (userId, Cascade)"
    profiles ||--o{ profile_skills : "has (profileId, Cascade)"
    skills ||--o{ profile_skills : "belongs_to (skillId, Cascade)"
```

---

## 2. Complete Prisma Schema

Below is the complete, validated schema defined in `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "mysql"
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  STUDENT
  ADMIN
  RECRUITER
}

enum Proficiency {
  BEGINNER
  INTERMEDIATE
  ADVANCED
  EXPERT
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String?
  password  String?  // Nullable to support social OAuth sign-ins
  role      Role     @default(STUDENT)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  profile   Profile?

  @@map("users")
}

model Profile {
  id             String         @id @default(uuid())
  userId         String         @unique
  user           User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  avatarUrl      String?
  resumeUrl      String?
  bio            String?        @db.Text
  stream         String?        // e.g. Computer Science, Mechanical Engineering
  graduationYear Int?
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
  skills         ProfileSkill[]

  @@map("profiles")
}

model Skill {
  id        String         @id @default(uuid())
  name      String         @unique
  createdAt DateTime       @default(now())
  updatedAt DateTime       @updatedAt
  profiles  ProfileSkill[]

  @@map("skills")
}

model ProfileSkill {
  profileId   String
  profile     Profile     @relation(fields: [profileId], references: [id], onDelete: Cascade)
  skillId     String
  skill       Skill       @relation(fields: [skillId], references: [id], onDelete: Cascade)
  proficiency Proficiency @default(BEGINNER)
  createdAt   DateTime    @default(now())

  @@id([profileId, skillId])
  @@index([profileId])
  @@index([skillId])
  @@map("profile_skills")
}
```

---

## 3. Database Architecture Details

### Relationship Strategies
1. **User ↔ Profile (One-to-One)**
   - Managed via a unique foreign key `userId` on the `profiles` table.
   - Configured with `onDelete: Cascade` on the `Profile` model. If a student deletes their account, their profile is automatically purged.

2. **Profile ↔ Skill (Many-to-Many via Explicit Join Table)**
   - Instead of an implicit many-to-many relationship (where Prisma handles the join table invisibly), we implemented an **explicit join table** `ProfileSkill` (`profile_skills` in MySQL).
   - **Why?** This enables us to attach critical metadata (e.g. `proficiency` levels like BEGINNER, ADVANCED, etc.) and audit timestamps (`createdAt`) directly to the skill association.
   - Clean constraints are set: `onDelete: Cascade` on both keys, so deleting either a skill or a profile cleanly purges their join entries.

### Indexing & Performance
- **Primary Keys**: UUID strings provide collision-resistant keys suitable for distributed architectures.
- **Unique Indexes**: Implemented on `users.email` and `skills.name` to prevent duplicates and enable rapid queries.
- **Foreign Key Indexes**: Explicitly added `@@index([profileId])` and `@@index([skillId])` on the join table `profile_skills` to optimize join queries during profile retrievals.

---

## 4. Migration Strategy & Commands

Prisma 7 separates schema definitions from database configurations. The database URL is fed via `prisma.config.ts`.

### Create and Apply Migration
To create a SQL migration file and apply it to your MySQL instance, run:
```bash
npx prisma migrate dev --name init_users_profiles_skills
```
*This command parses your schema, generates standard SQL statements in `prisma/migrations/`, executes them against your database, and generates fresh Prisma Client typings.*

### Check Migration Status
To check if your database schema matches your current migration history:
```bash
npx prisma migrate status
```

### Apply Migrations in Production/Staging
For automated CI/CD deployments, execute:
```bash
npx prisma migrate deploy
```

---

## 5. Seeding Strategy

Seeding is registered directly in the `prisma.config.ts` file under `migrations.seed` to maintain type-safe TypeScript execution using `tsx`:

### Seed Command
```bash
npx prisma db seed
```

### Script Execution Flow
1. **Clean Slate**: Cleans existing rows in reverse dependency order (`profile_skills` → `profiles` → `users` → `skills`) to prevent foreign key constraint violations.
2. **Reference Seeding**: Populates standard skill entities (e.g., TypeScript, Next.js, System Design).
3. **Mock Accounts**: Populates a sample student (`john.doe@university.edu`), an admin (`admin@placementpilot.ai`), and a recruiter (`jane.smith@corporation.com`).
4. **Metadata Linking**: Associates specific skills with the student's profile, defining varying proficiency tiers (e.g. advanced React, intermediate Next.js).

---

## 6. Prisma 7 Best Practices

1. **Explicit Driver Adapters**: Prisma 7 requires driver adapters to optimize execution. In this setup, we use `@prisma/adapter-mariadb` combined with `mariadb` driver configs, parsing connection strings dynamically in `src/db/client.ts`.
2. **Connection Pool Limits**: 
   - Local/development connections are restricted to 5 concurrent threads to prevent resource exhaustion.
   - Production server connections are increased to 20 threads.
3. **Avoid Client Side Execution**: Always guard imports and wrap client instantiations (`typeof window === 'undefined'`) to prevent bundler leaks into edge client browsers.
4. **Cascade Safety**: When creating relational data, rely on DB-level cascade deletes configured via `@relation(..., onDelete: Cascade)` rather than manual application-level cleanups.
