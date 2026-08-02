export const dynamic = "force-dynamic";

import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  User,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  Briefcase,
  Linkedin,
  Github,
  Globe,
  Plus,
  Edit2,
  Award,
  Sparkles,
} from "lucide-react";
import { getProfileData } from "@/lib/actions/profile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Utility function to calculate profile completion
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

export default async function ProfilePage() {
  const response = await getProfileData();

  if (!response.success || !response.user) {
    redirect("/login");
  }

  const { user } = response;
  const profile = (user.profile || {}) as any;
  const completionPercentage = calculateCompletion(user);

  // Helper to format dates cleanly
  const formatDate = (date: Date | null) => {
    if (!date) return "Not specified";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case "BEGINNER":
        return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-900/50 dark:text-slate-400";
      case "INTERMEDIATE":
        return "bg-primary/10 text-primary border-primary/20";
      case "ADVANCED":
        return "bg-secondary/10 text-secondary border-secondary/20";
      case "EXPERT":
        return "bg-success/10 text-success border-success/20";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header Panel */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-secondary/10 to-transparent p-8 border border-border/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="h-20 w-20 rounded-full border border-border shadow-md overflow-hidden bg-card flex items-center justify-center text-primary font-bold text-3xl font-heading">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt={user.name || "User Avatar"} className="h-full w-full object-cover" />
            ) : (
              (user.name || "JD").split(" ").map((n: string) => n[0]).join("")
            )}
          </div>
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-bold tracking-tight">{user.name || "No name specified"}</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 font-medium">
              <Mail className="w-4 h-4" /> {user.email}
            </p>
            {profile.targetRole && (
              <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-full mt-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                Targeting: {profile.targetRole}
              </span>
            )}
          </div>
        </div>
        <Button size="sm" className="flex items-center gap-2 shrink-0 shadow-md" asChild>
          <Link href="/dashboard/profile/edit">
            <Edit2 className="w-4 h-4" /> Edit Profile
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Summary Card */}
        <div className="space-y-8">
          <Card className="shadow-md">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Profile Strength</CardTitle>
              <CardDescription>Target complete sections for job matching</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Progress Dial */}
              <div className="text-center space-y-2">
                <span className="text-5xl font-black font-sans text-primary">{completionPercentage}%</span>
                <div className="w-full bg-muted h-2 rounded-full overflow-hidden mt-2">
                  <div
                    className="bg-primary h-full transition-all duration-500 ease-out"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>

              {/* Progress Checklist */}
              <div className="space-y-3 pt-2 text-xs font-medium text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Personal Details</span>
                  <span className={user.name && (profile.phoneNumber || profile.bio) ? "text-success font-semibold" : "text-muted-foreground"}>
                    {user.name && (profile.phoneNumber || profile.bio) ? "✓ Completed" : "Pending"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Academics details</span>
                  <span className={profile.collegeName && profile.cgpa ? "text-success font-semibold" : "text-muted-foreground"}>
                    {profile.collegeName && profile.cgpa ? "✓ Completed" : "Pending"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Career & Social links</span>
                  <span className={profile.targetRole || profile.linkedinUrl ? "text-success font-semibold" : "text-muted-foreground"}>
                    {profile.targetRole || profile.linkedinUrl ? "✓ Completed" : "Pending"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Skills inventory</span>
                  <span className={profile.skills && profile.skills.length > 0 ? "text-success font-semibold" : "text-muted-foreground"}>
                    {profile.skills && profile.skills.length > 0 ? "✓ Completed" : "Pending"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Social Links Panel */}
          <Card className="shadow-md">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Connected Accounts</CardTitle>
              <CardDescription>Social links and portfolios</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {profile.linkedinUrl ? (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <Linkedin className="w-5 h-5 text-blue-600" /> LinkedIn
                  </span>
                  <span className="text-xs text-primary font-medium hover:underline">View Account</span>
                </a>
              ) : (
                <div className="p-3 rounded-lg border border-dashed border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-2"><Linkedin className="w-5 h-5 opacity-40" /> LinkedIn Link</span>
                  <span>Not added</span>
                </div>
              )}

              {profile.githubUrl ? (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <Github className="w-5 h-5 text-foreground" /> GitHub
                  </span>
                  <span className="text-xs text-primary font-medium hover:underline">View Account</span>
                </a>
              ) : (
                <div className="p-3 rounded-lg border border-dashed border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-2"><Github className="w-5 h-5 opacity-40" /> GitHub Link</span>
                  <span>Not added</span>
                </div>
              )}

              {profile.portfolioUrl ? (
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold">
                    <Globe className="w-5 h-5 text-secondary" /> Portfolio
                  </span>
                  <span className="text-xs text-primary font-medium hover:underline">View Site</span>
                </a>
              ) : (
                <div className="p-3 rounded-lg border border-dashed border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-2"><Globe className="w-5 h-5 opacity-40" /> Portfolio URL</span>
                  <span>Not added</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Detail Sections */}
        <div className="lg:col-span-2 space-y-8">
          {/* Personal Info */}
          <Card className="shadow-md">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {profile.bio && (
                <div className="space-y-1.5 pb-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">About Me / Bio</label>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{profile.bio}</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Phone Number</label>
                    <p className="text-xs font-semibold">{profile.phoneNumber || "Not specified"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Date of Birth</label>
                    <p className="text-xs font-semibold">{formatDate(profile.dateOfBirth)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Gender</label>
                    <p className="text-xs font-semibold">{profile.gender || "Not specified"}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Academic Info */}
          <Card className="shadow-md">
            <CardHeader className="pb-3 border-b border-border/40">
              <CardTitle className="text-lg">Academic Record</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                  <GraduationCap className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-3 flex-1">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {profile.collegeName || "College not specified"}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {profile.degree || "Degree not specified"}
                      {profile.stream ? ` in ${profile.stream}` : ""}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-1 border-t border-border/40">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Graduation Year</label>
                      <p className="text-xs font-semibold">{profile.graduationYear || "Not specified"}</p>
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">CGPA / Grade</label>
                      <p className="text-xs font-semibold">{profile.cgpa ? `${profile.cgpa.toFixed(2)} / 10.0` : "Not specified"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Skills Section */}
          <Card className="shadow-md">
            <CardHeader className="pb-3 border-b border-border/40 flex flex-row justify-between items-center">
              <div>
                <CardTitle className="text-lg">Skills Inventory</CardTitle>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href="/dashboard/profile/edit?tab=skills">
                  <Plus className="w-4 h-4 mr-1" /> Add Skill
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              {profile.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2.5">
                  {profile.skills.map((ps: any) => (
                    <div
                      key={ps.skillId}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getProficiencyColor(
                        ps.proficiency
                      )}`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>{ps.skill.name}</span>
                      <span className="text-[10px] uppercase font-bold opacity-75">({ps.proficiency.toLowerCase()})</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-sm text-muted-foreground space-y-2">
                  <Sparkles className="w-8 h-8 text-muted-foreground/45 mx-auto animate-pulse" />
                  <p>No skills added to your profile yet.</p>
                  <Button size="sm" variant="link" asChild>
                    <Link href="/dashboard/profile/edit?tab=skills">Add your first skill</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
