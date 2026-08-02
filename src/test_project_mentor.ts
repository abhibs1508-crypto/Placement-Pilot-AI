import dotenv from "dotenv";
dotenv.config();

import { generateContent } from "./lib/ai/groq";

const resumeA = `
John Doe
Frontend Developer
Skills: React, Next.js, HTML, CSS, JavaScript, TypeScript, Tailwind.
Experience:
- Frontend Engineer at TechCorp: Created websites using React and Next.js.
`;

const resumeB = `
Alice Watson
Machine Learning Specialist
Skills: Python, TensorFlow, NumPy, Pandas, Scikit-Learn, PyTorch.
Experience:
- ML Researcher: Built models to optimize computer vision tasks using PyTorch.
`;

const resumeC = `
Bob Jenkins
DevOps and Cloud Engineer
Skills: AWS, Docker, Kubernetes, Terraform, Linux.
Experience:
- Cloud Operations Specialist: Orchestrated microservices on AWS using Docker.
`;

async function testGenerateRecommendations(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING PROJECT RECOMMENDATIONS FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert technical director, recruiter, and career mentor.
Given the candidate's target role, resume skills, and gaps below, recommend exactly 3 tailored portfolio projects they should build to maximize their placement probability.

Target Goal: ${goal}
Current Skills: ["React", "JavaScript", "HTML", "CSS", "TypeScript"]
Placement Gaps to target: ["Next.js SSR", "Tailwind styling optimization"]

Candidate Resume Text:
"""
${resumeText}
"""

You must return valid raw JSON only. Follow the exact structure:
{
  "projects": [
    {
      "projectName": "string",
      "difficulty": "Beginner | Intermediate | Advanced",
      "priority": "High | Medium | Low",
      "priorityReason": "string",
      "estimatedDays": number,
      "skills": ["string"],
      "features": ["string"],
      "architecture": ["string"],
      "resumeImpact": number,
      "placementValue": number
    }
  ]
}
`;

  try {
    const responseText = await generateContent(prompt, true);
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson
        .replace(/^```json\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }
    const result = JSON.parse(cleanJson);
    console.log(JSON.stringify(result, null, 2));
    return result;
  } catch (err: any) {
    console.error("Recommendations generation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Project Mentor Agent Validation Test...");

  // 1. Generate recommendations checks
  const pA = await testGenerateRecommendations(resumeA, "Frontend Developer", "Resume A");
  const pB = await testGenerateRecommendations(resumeB, "AI Engineer", "Resume B");
  const pC = await testGenerateRecommendations(resumeC, "DevOps Engineer", "Resume C");

  console.log("\n==================================================");
  console.log("PROJECT MENTOR VALIDATION SUMMARY:");
  console.log("==================================================");
  if (pA && pB && pC) {
    const projA = pA.projects?.[0]?.projectName || "";
    const projB = pB.projects?.[0]?.projectName || "";
    const projC = pC.projects?.[0]?.projectName || "";

    console.log("Resume A First Project Suggestion:", projA);
    console.log("Resume B First Project Suggestion:", projB);
    console.log("Resume C First Project Suggestion:", projC);

    const diffProjects = projA !== projB;
    console.log("Recommended projects differ dynamically between Resume A and Resume B:", diffProjects);

    const isCloudSpecific = pC.projects?.some((p: any) => 
      p.skills.some((s: string) => s.toLowerCase().includes("aws") || s.toLowerCase().includes("docker") || s.toLowerCase().includes("kubernetes") || s.toLowerCase().includes("terraform"))
    );
    console.log("Cloud Resume suggestions contain Cloud/DevOps skills:", isCloudSpecific);

    const pass = diffProjects && isCloudSpecific;
    console.log(`\nProject Mentor Engine Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
