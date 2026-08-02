import dotenv from "dotenv";
dotenv.config();

import { generateContent } from "./lib/ai/groq";

const jobDescriptionA = `
Frontend Developer
Required Skills:
React
Next.js
TypeScript
REST APIs
Git
Docker

Responsibilities:
Build scalable web applications.
Collaborate with teams.
Optimize performance.
`;

const resumeA = `
John Doe
Frontend Developer
Skills: React, Next.js, TypeScript, Node.js, REST APIs, Git, Tailwind CSS.
Experience:
- Frontend Engineer at TechCorp (2 years): Built modern web apps using React and Next.js. Optimized bundle size and performance. Integrated REST APIs.
- Junior Developer at WebStart: Coded TypeScript features, used Git for version control.
`;

const resumeB = `
Jane Smith
UI Designer / Layout Specialist
Skills: HTML, CSS, Figma, Photoshop, WordPress.
Experience:
- Static Web Designer at DesignStudio (1 year): Crafted responsive layouts using raw HTML and CSS. Styled customer landing pages.
- Graphic Designer freelance: Created logos and visual mockups.
`;

async function testMatch(resumeText: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING: ${label}`);
  console.log(`==================================================`);

  const prompt = `
You are an expert technical recruiter, talent analyst, and career coach.
Analyze the candidate's resume text against the target job description to compute a detailed, custom job match analysis.

Candidate Resume Text:
"""
${resumeText}
"""

Target Job Description:
"""
${jobDescriptionA}
"""

Evaluate the fit dynamically on the following criteria:
1. Technical Skills: Compare technologies, languages, libraries, frameworks.
2. Experience & Projects: Match responsibilities, roles, projects.
3. Keyword Alignment & Fit: Identify gaps, overlaps, role fit.

Instructions:
- Calculate a dynamic "matchPercentage" (integer, 0 to 100). Be objective and realistic. An exact match is 85-100, good match is 70-84, average match is 50-69, weak match is 0-49.
- Extract "matchedSkills" (skills actually present in both resume and job description).
- Extract "missingSkills" (critical skills in job description that are missing from the resume).
- Generate custom "strengths" (at least 3 specific points where candidate matches or exceeds requirements, referencing their projects/experience).
- Generate custom "weaknesses" (at least 3 specific points where candidate lacks experience or skill density, referencing their resume details vs job description).
- Generate custom "recommendations" (at least 3 actionable suggestions to bridge the gap, e.g. "Add a Docker deployment to Project X", "Obtain Certification Y", etc.).

All response points in matched/missing skills, strengths, weaknesses, and recommendations MUST be explicitly customized to this candidate's resume and this job description. Do NOT use generic mock details or templates.

JSON Response Schema (Strictly follow this structure. Output valid raw JSON only, no markdown wrappers, no backticks, no markdown code blocks, and no extra text):
{
  "matchPercentage": number (0-100),
  "matchedSkills": string[],
  "missingSkills": string[],
  "strengths": string[],
  "weaknesses": string[],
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
    console.error("Analysis Failed:", err.message);
  }
}

async function main() {
  console.log("Starting Job Match Engine Validation Test...");
  const resultA = await testMatch(resumeA, "Resume A (React, Next.js, TS) vs Job A (React, Next.js, Docker)");
  const resultB = await testMatch(resumeB, "Resume B (HTML, CSS only) vs Job A (React, Next.js, Docker)");

  console.log("\n==================================================");
  console.log("VALIDATION SUMMARY:");
  console.log("==================================================");
  if (resultA && resultB) {
    console.log(`Resume A Match Score: ${resultA.matchPercentage}%`);
    console.log(`Resume B Match Score: ${resultB.matchPercentage}%`);
    
    const scoreDiff = resultA.matchPercentage - resultB.matchPercentage;
    console.log(`Difference in Match Scores: ${scoreDiff}%`);
    
    const dockerInMissing = resultA.missingSkills.some((s: string) => s.toLowerCase().includes("docker"));
    console.log(`Is 'Docker' in Resume A Missing Skills?:`, dockerInMissing);
    
    const differentStrengths = JSON.stringify(resultA.strengths) !== JSON.stringify(resultB.strengths);
    console.log(`Are Strengths different?:`, differentStrengths);

    const differentRecommendations = JSON.stringify(resultA.recommendations) !== JSON.stringify(resultB.recommendations);
    console.log(`Are Recommendations different?:`, differentRecommendations);

    const pass = resultA.matchPercentage >= 75 && resultB.matchPercentage < 50 && dockerInMissing && differentStrengths && differentRecommendations;
    console.log(`\nAnti-Mock Validation Status: ${pass ? "✅ PASSED (Dynamic AI Match Engine is fully active)" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not retrieve results.");
  }
}

main();
