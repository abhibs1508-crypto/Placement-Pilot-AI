import { Role, Proficiency } from "@prisma/client";
import { db as prisma } from "../src/db/client";

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Clean old data in dependency order
  console.log("🗑️ Clearing existing database tables...");
  await prisma.profileSkill.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.skill.deleteMany({});

  // 2. Seed Default Core Skills
  console.log("💾 Seeding default system skills...");
  const skillNames = [
    "TypeScript",
    "Next.js",
    "React",
    "Node.js",
    "Python",
    "MySQL",
    "Prisma ORM",
    "System Design",
    "Data Structures & Algorithms",
    "Framer Motion",
    "Tailwind CSS",
    "Docker",
    "Cloudinary",
  ];

  const createdSkills = [];
  for (const name of skillNames) {
    const skill = await prisma.skill.create({
      data: { name },
    });
    createdSkills.push(skill);
  }
  console.log(`✅ Created ${createdSkills.length} default skills.`);

  // 3. Seed Mock Users
  console.log("👤 Seeding mock users and profiles...");

  // User 1: Student John Doe
  const studentUser = await prisma.user.create({
    data: {
      email: "john.doe@university.edu",
      name: "John Doe",
      password: "hashed_student_password_xyz", // In production, hash using bcrypt/argon2
      role: Role.STUDENT,
      profile: {
        create: {
          avatarUrl: "https://images.cloudinary.com/demo/image/upload/sample_avatar.jpg",
          resumeUrl: "https://images.cloudinary.com/demo/files/sample_resume.pdf",
          bio: "Passionate computer science student aiming for full-stack engineering roles. Experienced in React and TypeScript.",
          stream: "Computer Science & Engineering",
          graduationYear: 2026,
        },
      },
    },
    include: {
      profile: true,
    },
  });

  // User 2: Recruiter Jane Smith
  await prisma.user.create({
    data: {
      email: "jane.smith@corporation.com",
      name: "Jane Smith",
      password: "hashed_recruiter_password_123",
      role: Role.RECRUITER,
    },
  });

  // User 3: Admin User
  await prisma.user.create({
    data: {
      email: "admin@placementpilot.ai",
      name: "System Admin",
      password: "hashed_admin_password_abc",
      role: Role.ADMIN,
    },
  });

  console.log("✅ Created mock users: Student, Recruiter, Admin.");

  // 4. Seed Profile-Skill Associations (Student Skills)
  if (studentUser.profile) {
    const studentProfileId = studentUser.profile.id;

    // Find a few skills to associate
    const tsSkill = createdSkills.find((s) => s.name === "TypeScript");
    const nextSkill = createdSkills.find((s) => s.name === "Next.js");
    const dsaSkill = createdSkills.find((s) => s.name === "Data Structures & Algorithms");

    if (tsSkill && nextSkill && dsaSkill) {
      await prisma.profileSkill.createMany({
        data: [
          {
            profileId: studentProfileId,
            skillId: tsSkill.id,
            proficiency: Proficiency.ADVANCED,
          },
          {
            profileId: studentProfileId,
            skillId: nextSkill.id,
            proficiency: Proficiency.INTERMEDIATE,
          },
          {
            profileId: studentProfileId,
            skillId: dsaSkill.id,
            proficiency: Proficiency.EXPERT,
          },
        ],
      });
      console.log("✅ Associated skills with student profile.");
    }
  }

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
