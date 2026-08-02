import { getProfileData } from "@/lib/actions/profile";
import { getRecentActivities } from "@/lib/services/activity";

export interface DashboardMetrics {
  userName: string;
  email: string;
  targetRole: string;
  completionPercentage: number;
  skillsCount: number;
  missingFields: string[];
  recentActivities: any[];
}

/**
 * Aggregates all user metrics, completion checklists, skills inventory,
 * and recent logs to render on the dashboard page.
 */
export async function getDashboardData(): Promise<{ success: boolean; data?: DashboardMetrics; error?: string }> {
  try {
    // 1. Fetch user profile data
    const profileResponse = await getProfileData();
    if (!profileResponse.success || !profileResponse.user) {
      return { success: false, error: profileResponse.error || "Failed to retrieve user profile data" };
    }

    const { user } = profileResponse;
    const profile = (user.profile || {}) as any;

    // 2. Fetch recent activity logs
    const activityResponse = await getRecentActivities(user.id, 5);
    const recentActivities = activityResponse.success ? activityResponse.activities : [];

    // 3. Calculate Profile Completion Percentage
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

    const skillsCount = profile.skills ? profile.skills.length : 0;
    const skillsScore = skillsCount > 0 ? 25 : 0;

    const completionPercentage = Math.round(personalScore + academicScore + careerSocialScore + skillsScore);

    // 4. Generate dynamically calculated missing fields checklist
    const missingFields: string[] = [];
    if (!profile.bio) missingFields.push("Add professional bio");
    if (!profile.avatarUrl) missingFields.push("Add profile image");
    if (!profile.phoneNumber) missingFields.push("Add phone number");
    if (!profile.gender || !profile.dateOfBirth) missingFields.push("Complete personal details");
    if (!profile.collegeName || !profile.degree || !profile.cgpa) missingFields.push("Add academic record");
    if (!profile.targetRole) missingFields.push("Specify target career role");
    if (!profile.linkedinUrl) missingFields.push("Add LinkedIn profile URL");
    if (!profile.githubUrl) missingFields.push("Add GitHub profile URL");
    if (!profile.portfolioUrl) missingFields.push("Add portfolio website URL");
    if (skillsCount === 0) missingFields.push("Add skills to inventory");

    return {
      success: true,
      data: {
        userName: user.name || "Guest",
        email: user.email,
        targetRole: profile.targetRole || "Not specified",
        completionPercentage,
        skillsCount,
        missingFields,
        recentActivities,
      },
    };
  } catch (error: any) {
    console.error("Dashboard data compilation error:", error);
    return { success: false, error: error.message || "Failed to aggregate dashboard data" };
  }
}
