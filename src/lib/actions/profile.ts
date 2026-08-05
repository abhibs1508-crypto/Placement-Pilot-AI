"use server";

import { db } from "@/db/client";
import { auth } from "@/auth";
import { ProfileSchema, ProfileSkillSchema, ProfileInput, ProfileSkillInput } from "@/lib/validations/profile";
import { Proficiency, ActivityType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/services/activity";

/**
 * Retrieves the profile of the currently authenticated user.
 * If the user profile does not exist in the database, it creates an empty one.
 */
export async function getProfileData() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;

    // Fetch user and profile including active skills
    let user = await db.user.findUnique({
      where: { id: userId },
      include: {
        profile: {
          include: {
            skills: {
              include: {
                skill: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    // Auto-create profile record if it does not exist
    if (!user.profile) {
      const newProfile = await db.profile.create({
        data: {
          userId: user.id,
        },
      });

      // Log profile creation activity
      await logActivity(user.id, ActivityType.PROFILE_CREATED, "Profile created and initialized.");

      // Refetch user to get the created profile
      user = await db.user.findUnique({
        where: { id: userId },
        include: {
          profile: {
            include: {
              skills: {
                include: {
                  skill: true,
                },
              },
            },
          },
        },
      }) as any;
    }

    return { success: true, user };
  } catch (error: any) {
    console.error("Failed to fetch profile:", error);
    return { success: false, error: error.message || "An unexpected error occurred" };
  }
}

/**
 * Updates the user's personal, academic, career and social information in a transaction.
 */
export async function updateProfileData(input: ProfileInput) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;

    // Validate inputs
    const parsed = ProfileSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid input data" };
    }

    const {
      name,
      phoneNumber,
      dateOfBirth,
      gender,
      avatarUrl,
      bio,
      collegeName,
      degree,
      stream,
      graduationYear,
      cgpa,
      targetRole,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
    } = parsed.data;

    // Run updates as a single transaction
    await db.$transaction(
      [
        db.user.update({
          where: { id: userId },
          data: { name },
        }),
        db.profile.update({
          where: { userId: userId },
          data: {
            phoneNumber: phoneNumber || null,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            gender: gender || null,
            avatarUrl: avatarUrl || null,
            bio: bio || null,
            collegeName: collegeName || null,
            degree: degree || null,
            stream: stream || null,
            graduationYear: graduationYear || null,
            cgpa: cgpa || null,
            targetRole: targetRole || null,
            linkedinUrl: linkedinUrl || null,
            githubUrl: githubUrl || null,
            portfolioUrl: portfolioUrl || null,
          },
        }),
      ],
      {
        maxWait: 10000,
        timeout: 60000,
      }
    );

    // Log profile update activity
    await logActivity(userId, ActivityType.PROFILE_UPDATED, "Profile information updated.");

    revalidatePath("/dashboard/profile");
    return { success: true, message: "Profile updated successfully!" };
  } catch (error: any) {
    console.error("Failed to update profile:", error);
    return { success: false, error: error.message || "An unexpected error occurred during update" };
  }
}

/**
 * Adds or updates a skill association for the authenticated user.
 */
export async function addProfileSkill(input: ProfileSkillInput) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;

    // Validate inputs
    const parsed = ProfileSkillSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid input data" };
    }

    const { skillName, proficiency } = parsed.data;
    const cleanName = skillName.trim();

    // Get the user's profile
    const profile = await db.profile.findUnique({
      where: { userId: userId },
    });

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    // Find or create global skill node
    let skill = await db.skill.findUnique({
      where: { name: cleanName },
    });

    if (!skill) {
      skill = await db.skill.create({
        data: { name: cleanName },
      });
    }

    // Upsert ProfileSkill association
    await db.profileSkill.upsert({
      where: {
        profileId_skillId: {
          profileId: profile.id,
          skillId: skill.id,
        },
      },
      update: {
        proficiency: proficiency as Proficiency,
      },
      create: {
        profileId: profile.id,
        skillId: skill.id,
        proficiency: proficiency as Proficiency,
      },
    });

    // Log skill addition activity
    await logActivity(userId, ActivityType.SKILL_ADDED, `Added skill: ${cleanName} (${proficiency.toLowerCase()})`);

    revalidatePath("/dashboard/profile");
    return { success: true, message: "Skill added successfully!" };
  } catch (error: any) {
    console.error("Failed to add skill:", error);
    return { success: false, error: error.message || "An unexpected error occurred" };
  }
}

/**
 * Deletes a skill association from the user's profile.
 */
export async function deleteProfileSkill(skillId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;

    // Get user's profile
    const profile = await db.profile.findUnique({
      where: { userId: userId },
    });

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    // Find skill name before deletion for logging
    const profileSkill = await db.profileSkill.findUnique({
      where: {
        profileId_skillId: {
          profileId: profile.id,
          skillId: skillId,
        },
      },
      include: {
        skill: true,
      },
    });
    const skillName = profileSkill?.skill.name || "Unknown skill";

    // Delete skill association
    await db.profileSkill.delete({
      where: {
        profileId_skillId: {
          profileId: profile.id,
          skillId: skillId,
        },
      },
    });

    // Log skill deletion activity
    await logActivity(userId, ActivityType.SKILL_DELETED, `Removed skill: ${skillName}`);

    revalidatePath("/dashboard/profile");
    return { success: true, message: "Skill deleted successfully!" };
  } catch (error: any) {
    console.error("Failed to delete skill:", error);
    return { success: false, error: error.message || "An unexpected error occurred" };
  }
}
