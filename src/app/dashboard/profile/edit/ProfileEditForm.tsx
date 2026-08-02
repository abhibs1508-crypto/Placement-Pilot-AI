"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  GraduationCap,
  Briefcase,
  Share2,
  Award,
  Loader2,
  AlertCircle,
  CheckCircle,
  Plus,
  Trash2,
  ArrowLeft,
  Calendar,
  Phone,
} from "lucide-react";
import { updateProfileData, addProfileSkill, deleteProfileSkill } from "@/lib/actions/profile";
import { ProfileSchema, ProfileSkillSchema } from "@/lib/validations/profile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface ProfileEditFormProps {
  user: any;
}

export default function ProfileEditForm({ user }: ProfileEditFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "personal";

  const profile = user.profile || {};

  // Form tab navigation state
  const [activeTab, setActiveTab] = useState(initialTab);

  // Form input states
  const [name, setName] = useState(user.name || "");
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber || "");
  const [dateOfBirth, setDateOfBirth] = useState(
    profile.dateOfBirth ? new Date(profile.dateOfBirth).toISOString().split("T")[0] : ""
  );
  const [gender, setGender] = useState(profile.gender || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || "");
  const [bio, setBio] = useState(profile.bio || "");

  const [collegeName, setCollegeName] = useState(profile.collegeName || "");
  const [degree, setDegree] = useState(profile.degree || "");
  const [stream, setStream] = useState(profile.stream || ""); // branch
  const [graduationYear, setGraduationYear] = useState(profile.graduationYear?.toString() || "");
  const [cgpa, setCgpa] = useState(profile.cgpa?.toString() || "");

  const [targetRole, setTargetRole] = useState(profile.targetRole || "");

  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl || "");
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile.portfolioUrl || "");

  // Skill states
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillProficiency, setNewSkillProficiency] = useState("BEGINNER");
  const [skillLoading, setSkillLoading] = useState(false);

  // Status states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    const formData = {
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
    };

    // 1. Zod client validation
    const validation = ProfileSchema.safeParse(formData);
    if (!validation.success) {
      setIsLoading(false);
      const errors: Record<string, string> = {};
      validation.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setFieldErrors(errors);
      setError("Please fix the validation errors below.");
      return;
    }

    // 2. Call server-side update action
    const response = await updateProfileData(validation.data);
    setIsLoading(false);

    if (!response.success) {
      setError(response.error || "Failed to update profile");
    } else {
      setSuccess(response.message || "Profile saved successfully!");
      setTimeout(() => {
        router.refresh();
        router.push("/dashboard/profile");
      }, 1500);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setSkillLoading(true);
    setError(null);

    const skillPayload = {
      skillName: newSkillName,
      proficiency: newSkillProficiency as any,
    };

    // 1. Zod client check
    const validation = ProfileSkillSchema.safeParse(skillPayload);
    if (!validation.success) {
      setSkillLoading(false);
      setError(validation.error.issues[0]?.message || "Invalid skill entries");
      return;
    }

    // 2. Server action
    const response = await addProfileSkill(validation.data);
    setSkillLoading(false);

    if (!response.success) {
      setError(response.error || "Failed to add skill");
    } else {
      setNewSkillName("");
      router.refresh();
      // Reload page state by re-fetching
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  const handleDeleteSkill = async (skillId: string) => {
    setSkillLoading(true);
    const response = await deleteProfileSkill(skillId);
    setSkillLoading(false);

    if (!response.success) {
      setError(response.error || "Failed to delete skill");
    } else {
      router.refresh();
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  const tabs = [
    { id: "personal", label: "Personal Details", icon: User },
    { id: "academic", label: "Academics & Career", icon: GraduationCap },
    { id: "socials", label: "Social Links", icon: Share2 },
    { id: "skills", label: "Skills Inventory", icon: Award },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Back Button */}
      <div className="flex items-center justify-between">
        <Link href="/dashboard/profile" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-semibold">
          <ArrowLeft className="w-4 h-4" /> Back to Profile
        </Link>
        <h1 className="font-heading text-xl font-bold tracking-tight">Edit Profile</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Tabs - Left Column */}
        <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setError(null);
                setSuccess(null);
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground border border-border/45"
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Form - Right Column */}
        <div className="md:col-span-3">
          <Card className="shadow-md">
            <CardHeader className="border-b border-border/40 pb-4">
              <CardTitle className="text-lg">
                {tabs.find((t) => t.id === activeTab)?.label}
              </CardTitle>
              <CardDescription>Update your profile metadata fields</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {/* Error and Success Alerts */}
              {error && (
                <div className="flex items-center gap-2 p-3 text-xs bg-danger/10 border border-danger/30 text-danger rounded-lg mb-6">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-2 p-3 text-xs bg-success/10 border border-success/30 text-success rounded-lg mb-6">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              {/* Form elements */}
              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* 1. PERSONAL TAB */}
                {activeTab === "personal" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Full Name</label>
                        <Input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Name"
                          disabled={isLoading}
                        />
                        {fieldErrors.name && (
                          <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.name}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email Address (Read-Only)</label>
                        <Input value={user.email} disabled className="bg-muted opacity-80" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone Number</label>
                        <Input
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="+91 9876543210"
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date of Birth</label>
                        <Input
                          type="date"
                          value={dateOfBirth}
                          onChange={(e) => setDateOfBirth(e.target.value)}
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Gender</label>
                        <Select
                          value={gender}
                          onChange={(e: any) => setGender(e.target.value)}
                          options={[
                            { value: "", label: "Select Gender" },
                            { value: "Male", label: "Male" },
                            { value: "Female", label: "Female" },
                            { value: "Other", label: "Other" },
                          ]}
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Profile Image URL</label>
                      <Input
                        value={avatarUrl}
                        onChange={(e) => setAvatarUrl(e.target.value)}
                        placeholder="https://cloudinary.com/..."
                        disabled={isLoading}
                      />
                      {fieldErrors.avatarUrl && (
                        <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.avatarUrl}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Professional Bio</label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell recruiters about yourself..."
                        rows={4}
                        disabled={isLoading}
                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 resize-y"
                      />
                      {fieldErrors.bio && (
                        <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.bio}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. ACADEMIC TAB */}
                {activeTab === "academic" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">College Name</label>
                      <Input
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        placeholder="University / Institute Name"
                        disabled={isLoading}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Degree</label>
                        <Input
                          value={degree}
                          onChange={(e) => setDegree(e.target.value)}
                          placeholder="B.Tech, M.Tech, MCA, etc."
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Branch / Stream</label>
                        <Input
                          value={stream}
                          onChange={(e) => setStream(e.target.value)}
                          placeholder="Computer Science, Electronics, etc."
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Graduation Year</label>
                        <Input
                          type="number"
                          value={graduationYear}
                          onChange={(e) => setGraduationYear(e.target.value)}
                          placeholder="2026"
                          disabled={isLoading}
                        />
                        {fieldErrors.graduationYear && (
                          <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.graduationYear}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CGPA / Grade (out of 10.0)</label>
                        <Input
                          type="number"
                          step="0.01"
                          value={cgpa}
                          onChange={(e) => setCgpa(e.target.value)}
                          placeholder="8.50"
                          disabled={isLoading}
                        />
                        {fieldErrors.cgpa && (
                          <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.cgpa}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 border-t border-border/40 pt-4 mt-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Target Job Role</label>
                      <Select
                        value={targetRole}
                        onChange={(e: any) => setTargetRole(e.target.value)}
                        options={[
                          { value: "", label: "Select Target Career Role" },
                          { value: "Frontend Developer", label: "Frontend Developer" },
                          { value: "Backend Developer", label: "Backend Developer" },
                          { value: "Full Stack Developer", label: "Full Stack Developer" },
                          { value: "Data Analyst", label: "Data Analyst" },
                          { value: "AI Engineer", label: "AI Engineer" },
                        ]}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                )}

                {/* 3. SOCIALS TAB */}
                {activeTab === "socials" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">LinkedIn Profile URL</label>
                      <Input
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        placeholder="https://linkedin.com/in/username"
                        disabled={isLoading}
                      />
                      {fieldErrors.linkedinUrl && (
                        <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.linkedinUrl}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">GitHub Profile URL</label>
                      <Input
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                        placeholder="https://github.com/username"
                        disabled={isLoading}
                      />
                      {fieldErrors.githubUrl && (
                        <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.githubUrl}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Portfolio Website URL</label>
                      <Input
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="https://myportfolio.com"
                        disabled={isLoading}
                      />
                      {fieldErrors.portfolioUrl && (
                        <p className="text-xs text-danger font-medium mt-0.5">{fieldErrors.portfolioUrl}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Save Button for Forms (Not needed in Skills Tab because Skills are added dynamically) */}
                {activeTab !== "skills" && (
                  <div className="flex justify-end gap-3 border-t border-border/40 pt-4">
                    <Button variant="outline" size="sm" type="button" asChild>
                      <Link href="/dashboard/profile">Cancel</Link>
                    </Button>
                    <Button size="sm" type="submit" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                        </>
                      ) : (
                        "Save Profile"
                      )}
                    </Button>
                  </div>
                )}
              </form>

              {/* 4. SKILLS TAB (Handled separately since it is dynamic adding/deleting) */}
              {activeTab === "skills" && (
                <div className="space-y-6">
                  {/* Add Skill Panel */}
                  <form onSubmit={handleAddSkill} className="p-4 rounded-lg bg-muted/20 border border-border space-y-4">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Add New Skill</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Skill Name</label>
                        <Input
                          value={newSkillName}
                          onChange={(e) => setNewSkillName(e.target.value)}
                          placeholder="e.g. Next.js, Python, Figma"
                          disabled={skillLoading}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Proficiency Level</label>
                        <Select
                          value={newSkillProficiency}
                          onChange={(e: any) => setNewSkillProficiency(e.target.value)}
                          options={[
                            { value: "BEGINNER", label: "Beginner" },
                            { value: "INTERMEDIATE", label: "Intermediate" },
                            { value: "ADVANCED", label: "Advanced" },
                            { value: "EXPERT", label: "Expert" },
                          ]}
                          disabled={skillLoading}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end pt-1">
                      <Button size="sm" type="submit" disabled={skillLoading || !newSkillName.trim()}>
                        {skillLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Plus className="w-4 h-4 mr-1" /> Add to Inventory
                          </>
                        )}
                      </Button>
                    </div>
                  </form>

                  {/* Active Skills List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Active Inventory</h4>
                    {profile.skills && profile.skills.length > 0 ? (
                      <div className="divide-y divide-border/40 border border-border rounded-lg bg-card">
                        {profile.skills.map((ps: any) => (
                          <div key={ps.skillId} className="flex justify-between items-center p-3 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{ps.skill.name}</span>
                              <span className="text-[10px] uppercase font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-full">
                                {ps.proficiency.toLowerCase()}
                              </span>
                            </div>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-danger hover:bg-danger/10 hover:text-danger h-8 w-8"
                              onClick={() => handleDeleteSkill(ps.skillId)}
                              disabled={skillLoading}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground text-center py-4 bg-muted/10 border border-dashed border-border rounded-lg">
                        No skills listed yet. Add some skills above to improve your completion percentage.
                      </p>
                    )}
                  </div>

                  <div className="flex justify-end border-t border-border/40 pt-4 mt-6">
                    <Button size="sm" asChild>
                      <Link href="/dashboard/profile">Done Editing</Link>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
