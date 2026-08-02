import dotenv from "dotenv";
dotenv.config();

import { generateContent } from "./lib/ai/groq";

const resumeA = `
John Doe
Frontend Developer
Skills: React, Next.js, TypeScript, Tailwind CSS, HTML, CSS.
Experience:
- Frontend Engineer at TechCorp (2 years): Built modern web apps using React and Next.js. Optimized bundle size and performance.
`;

const resumeB = `
Alice Watson
Machine Learning Specialist
Skills: Python, PyTorch, TensorFlow, Scikit-Learn, Pandas, NumPy, Machine Learning.
Experience:
- ML Engineer at DataAI: Trained deep neural networks, optimized TensorFlow models for inference, built data pre-processing pipelines.
`;

const resumeC = `
Bob Jenkins
DevOps and Cloud Engineer
Skills: AWS, Docker, Kubernetes, CI/CD pipelines, GitHub Actions, Terraform, Linux.
Experience:
- Cloud Operations Specialist: Managed Kubernetes clusters, set up AWS ECS services, automated CI/CD deployments using Docker.
`;

async function testCareerIntel(resumeText: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING CAREER INTEL FOR: ${label}`);
  console.log(`==================================================`);

  const prompt = `
You are an expert career intelligence architect, professional recruiter, and LLM systems engineer.
Analyze the candidate's resume text below and generate the career intelligence analysis:
1. Top 5 Career Domains (e.g., Frontend Developer, Full Stack Developer, DevOps Engineer, AI Engineer, UI/UX Engineer, Backend Developer, Cloud Engineer, Data Scientist, Machine Learning Engineer) that best match the candidate's experience, skills, and projects.
2. For each of the 5 domains, provide:
   - A realistic "readinessScore" (0-100).
   - "strengths": at least 3 custom strengths matching this domain.
   - "missingSkills": critical technical skills or tools missing for this domain.
   - "suggestions": actionable learning steps or project suggestions.
3. Top 10 Recommended Jobs that match their skills and domains. For each job, provide:
   - "title": Job title.
   - "matchScore": Match score percentage (0-100).

Candidate Resume Text:
"""
${resumeText}
"""

You must return valid raw JSON only. No markdown, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "domains": [
    {
      "domain": "string",
      "readinessScore": number,
      "strengths": string[],
      "missingSkills": string[],
      "suggestions": string[]
    }
  ],
  "recommendedJobs": [
    {
      "title": "string",
      "matchScore": number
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
    console.error("Test failed:", err.message);
  }
}

async function main() {
  console.log("Starting Career Intelligence Validation Test...");
  const resultA = await testCareerIntel(resumeA, "Resume A (React, Next.js, TS)");
  const resultB = await testCareerIntel(resumeB, "Resume B (Python, TensorFlow, ML)");
  const resultC = await testCareerIntel(resumeC, "Resume C (AWS, Docker, K8s)");

  console.log("\n==================================================");
  console.log("SUMMARY OF CAREER DOMAIN RANKINGS:");
  console.log("==================================================");
  if (resultA && resultB && resultC) {
    console.log("Resume A Top Domains:", resultA.domains.slice(0, 2).map((d: any) => `${d.domain} (${d.readinessScore}%)`).join(", "));
    console.log("Resume B Top Domains:", resultB.domains.slice(0, 2).map((d: any) => `${d.domain} (${d.readinessScore}%)`).join(", "));
    console.log("Resume C Top Domains:", resultC.domains.slice(0, 2).map((d: any) => `${d.domain} (${d.readinessScore}%)`).join(", "));

    const matchA = resultA.domains.some((d: any) => d.domain.toLowerCase().includes("frontend") || d.domain.toLowerCase().includes("full stack"));
    const matchB = resultB.domains.some((d: any) => d.domain.toLowerCase().includes("ai") || d.domain.toLowerCase().includes("data") || d.domain.toLowerCase().includes("machine learning"));
    const matchC = resultC.domains.some((d: any) => d.domain.toLowerCase().includes("cloud") || d.domain.toLowerCase().includes("devops"));

    console.log(`\nResume A Alignment check (Frontend/Full Stack in list):`, matchA);
    console.log(`Resume B Alignment check (AI/Data/ML in list):`, matchB);
    console.log(`Resume C Alignment check (Cloud/DevOps in list):`, matchC);

    const pass = matchA && matchB && matchC;
    console.log(`\nCareer Intelligence Validation Status: ${pass ? "✅ PASSED (Dynamic recommendations fully active)" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get results from Groq.");
  }
}

main();
