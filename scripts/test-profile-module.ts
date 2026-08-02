import { ProfileSchema, ProfileSkillSchema } from "../src/lib/validations/profile";

const logTest = (name: string, passed: boolean, info?: string) => {
  const status = passed ? "🟢 [PASS]" : "🔴 [FAIL]";
  console.log(`${status} ${name}${info ? ` - ${info}` : ""}`);
};

// Completion calculation test helper matching view page logic
function calculateCompletion(user: any) {
  const profile = user.profile;
  if (!profile) return 0;

  let personalScore = 0;
  const personalFields = [user.name, profile.phoneNumber, profile.dateOfBirth, profile.gender, profile.bio, profile.avatarUrl];
  const personalFilled = personalFields.filter(Boolean).length;
  personalScore = (personalFilled / personalFields.length) * 25;

  let academicScore = 0;
  const academicFields = [profile.collegeName, profile.degree, profile.stream, profile.graduationYear, profile.cgpa];
  const academicFilled = academicFields.filter(Boolean).length;
  academicScore = (academicFilled / academicFields.length) * 25;

  let careerSocialScore = 0;
  const careerSocialFields = [profile.targetRole, profile.linkedinUrl, profile.githubUrl, profile.portfolioUrl];
  const careerSocialFilled = careerSocialFields.filter(Boolean).length;
  careerSocialScore = (careerSocialFilled / careerSocialFields.length) * 25;

  const skillsScore = profile.skills && profile.skills.length > 0 ? 25 : 0;

  return Math.round(personalScore + academicScore + careerSocialScore + skillsScore);
}

function runTests() {
  console.log("⚡ Starting Profile Module Logical Verification Tests...\n");
  let allPassed = true;

  // -------------------------------------------------------------
  // Test 1: Profile Validation Checks
  // -------------------------------------------------------------
  console.log("📋 Test Category 1: Profile Field Validations (Zod)");
  
  // Valid profile submission
  const validProfile = ProfileSchema.safeParse({
    name: "John Doe",
    phoneNumber: "+919876543210",
    dateOfBirth: "2000-01-01",
    gender: "Male",
    avatarUrl: "https://avatar.com/john.jpg",
    bio: "Computer science undergraduate.",
    collegeName: "IIT Delhi",
    degree: "B.Tech",
    stream: "Computer Science",
    graduationYear: "2026",
    cgpa: "9.23",
    targetRole: "Full Stack Developer",
    linkedinUrl: "https://linkedin.com/in/johndoe",
    githubUrl: "https://github.com/johndoe",
    portfolioUrl: "https://johndoe.dev",
  });
  logTest("Profile Schema - Complete Valid Payload", validProfile.success);
  if (!validProfile.success) allPassed = false;

  // Invalid CGPA Check (above 10)
  const invalidCgpa = ProfileSchema.safeParse({
    name: "John Doe",
    cgpa: "10.5",
  });
  logTest("Profile Schema - Catch CGPA Out of Range (> 10.0)", !invalidCgpa.success, !invalidCgpa.success ? invalidCgpa.error.issues[0]?.message : undefined);
  if (invalidCgpa.success) allPassed = false;

  // Invalid CGPA Check (below 0)
  const invalidNegativeCgpa = ProfileSchema.safeParse({
    name: "John Doe",
    cgpa: "-1.0",
  });
  logTest("Profile Schema - Catch Negative CGPA", !invalidNegativeCgpa.success, !invalidNegativeCgpa.success ? invalidNegativeCgpa.error.issues[0]?.message : undefined);
  if (invalidNegativeCgpa.success) allPassed = false;

  // Invalid Graduation Year
  const invalidYear = ProfileSchema.safeParse({
    name: "John Doe",
    graduationYear: "2200",
  });
  logTest("Profile Schema - Catch Out of Range Grad Year (> 2100)", !invalidYear.success, !invalidYear.success ? invalidYear.error.issues[0]?.message : undefined);
  if (invalidYear.success) allPassed = false;

  // Invalid Social URLs
  const invalidUrl = ProfileSchema.safeParse({
    name: "John Doe",
    linkedinUrl: "not-a-url",
  });
  logTest("Profile Schema - Catch Invalid LinkedIn URL format", !invalidUrl.success, !invalidUrl.success ? invalidUrl.error.issues[0]?.message : undefined);
  if (invalidUrl.success) allPassed = false;

  console.log("");

  // -------------------------------------------------------------
  // Test 2: Profile Skills Validation
  // -------------------------------------------------------------
  console.log("📋 Test Category 2: Skill Entry Validations");
  const validSkill = ProfileSkillSchema.safeParse({ skillName: "React", proficiency: "EXPERT" });
  const invalidSkill = ProfileSkillSchema.safeParse({ skillName: "", proficiency: "MIDLEVEL" });
  
  logTest("Skill Schema - Valid Entry", validSkill.success);
  logTest("Skill Schema - Invalid Proficiency Level Catch", !invalidSkill.success, !invalidSkill.success ? invalidSkill.error.issues[0]?.message : undefined);
  
  if (!validSkill.success || invalidSkill.success) allPassed = false;

  console.log("");

  // -------------------------------------------------------------
  // Test 3: Profile Completion Math
  // -------------------------------------------------------------
  console.log("📊 Test Category 3: Profile Completion Percentage Calculations");

  // Empty Profile (except name)
  const emptyUser = {
    name: "John Doe",
    profile: {
      phoneNumber: null,
      dateOfBirth: null,
      gender: null,
      avatarUrl: null,
      bio: null,
      collegeName: null,
      degree: null,
      stream: null,
      graduationYear: null,
      cgpa: null,
      targetRole: null,
      linkedinUrl: null,
      githubUrl: null,
      portfolioUrl: null,
      skills: [],
    },
  };
  const emptyCompletion = calculateCompletion(emptyUser);
  // Expected math:
  // Personal: Name filled out of 6 fields = 1/6 = 16.66% of 25 = 4.16%
  // Academics: 0/5 = 0%
  // Career/Social: 0/4 = 0%
  // Skills: 0%
  // Total = 4.16% -> Round to 4%
  logTest("Completion Math - Name Only Profile", emptyCompletion === 4, `Calculated ${emptyCompletion}% (Expected: 4%)`);
  if (emptyCompletion !== 4) allPassed = false;

  // Fully Completed Profile
  const completedUser = {
    name: "John Doe",
    profile: {
      phoneNumber: "+919876543210",
      dateOfBirth: "2000-01-01",
      gender: "Male",
      avatarUrl: "https://avatar.com/john.jpg",
      bio: "CS Undergraduate",
      collegeName: "IIT",
      degree: "B.Tech",
      stream: "CSE",
      graduationYear: 2026,
      cgpa: 9.5,
      targetRole: "Frontend Developer",
      linkedinUrl: "https://linkedin.com",
      githubUrl: "https://github.com",
      portfolioUrl: "https://portfolio.com",
      skills: [{ skillId: "react", proficiency: "EXPERT" }],
    },
  };
  const fullCompletion = calculateCompletion(completedUser);
  // Expected: 25% + 25% + 25% + 25% = 100%
  logTest("Completion Math - Fully Complete Profile", fullCompletion === 100, `Calculated ${fullCompletion}% (Expected: 100%)`);
  if (fullCompletion !== 100) allPassed = false;

  // Half Completed Profile
  const partialUser = {
    name: "John Doe",
    profile: {
      phoneNumber: "+919876543210",
      dateOfBirth: null,
      gender: null,
      avatarUrl: null,
      bio: "CS Student",
      collegeName: "IIT",
      degree: "B.Tech",
      stream: "CSE",
      graduationYear: 2026,
      cgpa: 9.0,
      targetRole: null,
      linkedinUrl: null,
      githubUrl: null,
      portfolioUrl: null,
      skills: [],
    },
  };
  const partialCompletion = calculateCompletion(partialUser);
  // Expected Math:
  // Personal: name + phone + bio = 3/6 = 50% of 25 = 12.5%
  // Academic: college + degree + stream + gradYear + cgpa = 5/5 = 100% of 25 = 25%
  // Career/Social: 0/4 = 0%
  // Skills: 0%
  // Total = 12.5% + 25% = 37.5% -> Round to 38%
  logTest("Completion Math - Partically Completed Profile", partialCompletion === 38, `Calculated ${partialCompletion}% (Expected: 38%)`);
  if (partialCompletion !== 38) allPassed = false;

  console.log("");

  // Final Summary
  if (allPassed) {
    console.log("🎉 SUCCESS: All logical unit tests for the Profile Module passed successfully!");
    process.exit(0);
  } else {
    console.error("❌ FAILURE: One or more profile module unit tests failed.");
    process.exit(1);
  }
}

runTests();
