import dotenv from "dotenv";
dotenv.config();

import { generateContent } from "./lib/ai/groq";

const resumeA = `
John Doe
Frontend & Full Stack Engineer
Skills: React, Next.js, TypeScript, Node.js, Express, Docker, MongoDB, REST APIs, Git.
Experience:
- Full Stack Engineer at Acme Web: Built interactive SaaS dashboards using Next.js and React. Set up containerized dev environments using Docker.
`;

const resumeB = `
Alice Watson
Machine Learning Specialist
Skills: Python, TensorFlow, PyTorch, Scikit-Learn, Pandas, NumPy, Machine Learning, SQL.
Experience:
- ML Intern at AI Lab: Trained deep neural networks, optimized TensorFlow inference models, processed large datasets.
`;

const resumeC = `
Bob Jenkins
DevOps and Cloud Engineer
Skills: AWS, Kubernetes, Docker, Terraform, CI/CD pipelines, GitHub Actions, Linux.
Experience:
- DevOps Specialist: Automated microservice deployments on AWS ECS and EKS using Terraform and Github Actions.
`;

async function testReadiness(resumeText: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING READINESS FOR: ${label}`);
  console.log(`==================================================`);

  const prompt = `
You are an expert AI Career Architect, University Placement Director, and Tech Talent Analyst.
Analyze the candidate's profile data to calculate a highly personalized and dynamic Placement Readiness report.

Active Resume Text:
"""
${resumeText}
"""

Evaluate and compute the following metrics dynamically (No mock values or static placeholders allowed! Return scores reflecting the actual strength of the profile. If they lack key skills or projects, reflect that critically in lower scores):
1. overallReadiness (0-100): Weighted average of overall placement readiness.
2. technicalReadiness (0-100): Mastery of technical topics, languages, and frameworks.
3. projectReadiness (0-100): Volume, scale, and complexity of projects.
4. communicationReadiness (0-100): Sentence structures, resume grammar, professional articulation.
5. industryReadiness (0-100): Tooling (Git, Docker, CI/CD) and workflow alignments.
6. Company Tier Readiness:
   - tier1Readiness (0-100): Match for top-tier product giants (high bar for DSA, System Design, Scale).
   - tier2Readiness (0-100): Match for mid-tier product companies.
   - startupReadiness (0-100): Match for fast-paced startups (valuing full-stack, speed, quick delivery).
   - serviceReadiness (0-100): Match for large service-based consulting firms.
7. missingSkills: Array of specific technologies, libraries, or tools not found in the profile but required for the target career path.
8. missingTopics: Array of engineering concepts, methodologies, or computer science fundamentals (e.g. System Design, DSA, Operating Systems) that need revision.
9. recommendedProjects: Array of concrete project ideas (at least 3) they should build to fill gaps (e.g. "Build a microservice backend using NestJS", "Add Prometheus/Grafana monitoring to Project X").
10. AI Roadmap: Actionable career learning roadmap:
    - roadmap30Days: Concrete items to learn/implement in the next 30 days.
    - roadmap60Days: Items for the next 60 days.
    - roadmap90Days: Items for the next 90 days.
11. recommendations: General career advice and interview strategies.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "overallReadiness": number,
  "technicalReadiness": number,
  "projectReadiness": number,
  "communicationReadiness": number,
  "industryReadiness": number,
  "tier1Readiness": number,
  "tier2Readiness": number,
  "startupReadiness": number,
  "serviceReadiness": number,
  "missingSkills": string[],
  "missingTopics": string[],
  "recommendedProjects": string[],
  "roadmap30Days": string[],
  "roadmap60Days": string[],
  "roadmap90Days": string[],
  "recommendations": string[]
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
  console.log("Starting Placement Readiness Validation Test...");
  const resultA = await testReadiness(resumeA, "Resume A (React, Next.js, Node.js, Docker)");
  const resultB = await testReadiness(resumeB, "Resume B (Python, Machine Learning, TensorFlow)");
  const resultC = await testReadiness(resumeC, "Resume C (AWS, Docker, Terraform, Kubernetes)");

  console.log("\n==================================================");
  console.log("PLACEMENT READINESS DYNAMIC SUMMARY:");
  console.log("==================================================");
  if (resultA && resultB && resultC) {
    console.log(`Resume A Startup Readiness: ${resultA.startupReadiness}%`);
    console.log(`Resume B Startup Readiness: ${resultB.startupReadiness}%`);
    console.log(`Resume C Startup Readiness: ${resultC.startupReadiness}%`);

    console.log(`Resume A Tier 1 Product Readiness: ${resultA.tier1Readiness}%`);
    console.log(`Resume B Tier 1 Product Readiness: ${resultB.tier1Readiness}%`);
    console.log(`Resume C Tier 1 Product Readiness: ${resultC.tier1Readiness}%`);

    console.log(`Resume A Missing Skills:`, resultA.missingSkills.slice(0, 3));
    console.log(`Resume B Missing Skills:`, resultB.missingSkills.slice(0, 3));
    console.log(`Resume C Missing Skills:`, resultC.missingSkills.slice(0, 3));

    // Dynamic checks
    const differentScores = resultA.startupReadiness !== resultB.startupReadiness || resultA.tier1Readiness !== resultC.tier1Readiness;
    console.log(`Are Scores different?:`, differentScores);
    
    const differentSkills = JSON.stringify(resultA.missingSkills) !== JSON.stringify(resultB.missingSkills);
    console.log(`Are Missing Skills different?:`, differentSkills);

    const differentRoadmaps = JSON.stringify(resultA.roadmap30Days) !== JSON.stringify(resultB.roadmap30Days);
    console.log(`Are Roadmaps different?:`, differentRoadmaps);

    const pass = differentScores && differentSkills && differentRoadmaps;
    console.log(`\nPlacement Readiness Engine Validation Status: ${pass ? "✅ PASSED (Anti-Mock Dynamic Engine active)" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get results from Groq.");
  }
}

main();
