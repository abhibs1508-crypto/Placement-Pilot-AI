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

async function testPathDetection(resumeText: string, goal: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING PATH DETECTION FOR: ${label} (Goal: ${goal})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert AI Career Navigator.
Identify exactly 3 possible framework paths or technology stacks that the candidate could choose to achieve their goal.

Goal: ${goal}
Resume:
"""
${resumeText}
"""

Return valid raw JSON only. Follow the exact structure:
[
  {
    "pathName": "string",
    "alignment": "string",
    "description": "string"
  }
]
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
    console.error("Path detection failed:", err.message);
  }
}

async function testRoadmapGeneration(resumeText: string, goal: string, path: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING ROADMAP GENERATION FOR: ${label} (Goal: ${goal}, Path: ${path})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert AI Career Navigator.
Create a personalized 5-step to 8-step learning roadmap to guide the candidate to placement readiness for their Goal and Selected Stack.

Goal: ${goal}
Path: ${path}
Resume:
"""
${resumeText}
"""

Return valid raw JSON only. Follow the exact structure:
{
  "milestones": [
    {
      "title": "string",
      "description": "string",
      "difficulty": "Beginner | Intermediate | Advanced | Placement Ready",
      "estimatedDays": number,
      "resources": {
        "documentation": "string",
        "roadmap": "string",
        "youtube": "string",
        "practice": "string"
      },
      "projects": ["string"]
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
    console.error("Roadmap generation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Career Navigation GPS Validation Test...");
  
  // 1. Path detection checks
  const pathsA = await testPathDetection(resumeA, "Full Stack Developer", "Resume A");
  const pathsB = await testPathDetection(resumeB, "AI Engineer", "Resume B");
  const pathsC = await testPathDetection(resumeC, "DevOps Engineer", "Resume C");

  const getPathList = (res: any) => {
    if (Array.isArray(res)) return res;
    if (res && typeof res === "object") {
      const keys = ["paths", "suggestedPaths", "data"];
      for (const k of keys) {
        if (Array.isArray(res[k])) return res[k];
      }
    }
    return [];
  };

  const listA = getPathList(pathsA);
  const listB = getPathList(pathsB);
  const listC = getPathList(pathsC);

  // 2. Roadmap generation checks
  let mapA = null;
  if (listA && listA.length > 0) {
    mapA = await testRoadmapGeneration(resumeA, "Full Stack Developer", listA[0].pathName, "Resume A");
  }

  console.log("\n==================================================");
  console.log("CAREER GPS VALIDATION SUMMARY:");
  console.log("==================================================");
  if (listA.length > 0 && listB.length > 0 && listC.length > 0 && mapA) {
    console.log("Resume A Detected Paths:", listA.map((p: any) => p.pathName).join(", "));
    console.log("Resume B Detected Paths:", listB.map((p: any) => p.pathName).join(", "));
    console.log("Resume C Detected Paths:", listC.map((p: any) => p.pathName).join(", "));
    
    console.log("Resume A Roadmap Milestones count:", mapA.milestones.length);
    console.log("First Milestone details:", mapA.milestones[0]);

    // Validation asserts
    const diffPaths = JSON.stringify(listA) !== JSON.stringify(listB);
    console.log("Paths differ dynamically between Resume A and Resume B:", diffPaths);

    const pass = diffPaths && mapA.milestones.length >= 5;
    console.log(`\nInteractive Roadmap Engine Status: ${pass ? "✅ PASSED (AI Career Navigation GPS dynamic and active)" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
