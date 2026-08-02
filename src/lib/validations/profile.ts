import { z } from "zod";

/**
 * Zod schema validation for user profile details.
 * Preprocesses empty form string submissions to nulls/undefineds.
 */
export const ProfileSchema = z.object({
  name: z.string().min(1, { message: "Full Name is required" }),
  phoneNumber: z.string().optional().or(z.literal("")),
  dateOfBirth: z.string().optional().or(z.literal("")),
  gender: z.string().optional().or(z.literal("")),
  avatarUrl: z.string().url({ message: "Invalid avatar URL" }).optional().or(z.literal("")),
  bio: z.string().max(1000, { message: "Bio cannot exceed 1000 characters" }).optional().or(z.literal("")),
  
  // Academic details
  collegeName: z.string().optional().or(z.literal("")),
  degree: z.string().optional().or(z.literal("")),
  stream: z.string().optional().or(z.literal("")), // branch
  graduationYear: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z.number().int().min(1900).max(2100, { message: "Invalid graduation year" }).optional()
  ),
  cgpa: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z.number().min(0).max(10.0, { message: "CGPA must be between 0.0 and 10.0" }).optional()
  ),
  
  // Career Details
  targetRole: z.string().optional().or(z.literal("")),
  
  // Social link URLs
  linkedinUrl: z.string().url({ message: "Invalid LinkedIn URL" }).optional().or(z.literal("")),
  githubUrl: z.string().url({ message: "Invalid GitHub URL" }).optional().or(z.literal("")),
  portfolioUrl: z.string().url({ message: "Invalid Portfolio URL" }).optional().or(z.literal("")),
});

/**
 * Zod schema validation for adding or updating profile skills.
 */
export const ProfileSkillSchema = z.object({
  skillName: z.string().min(1, { message: "Skill name is required" }).max(50, { message: "Skill name is too long" }),
  proficiency: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]),
});

export type ProfileInput = z.infer<typeof ProfileSchema>;
export type ProfileSkillInput = z.infer<typeof ProfileSkillSchema>;
