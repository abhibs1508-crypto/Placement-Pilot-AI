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

async function testPathDetection(resumeText: string, goal: string) {
  console.log(`Testing Path Detection...`);

  const prompt = `
You are an expert AI Career Navigator, recruiter, and LLM engineer.
Given the candidate's Resume text, skills list, and target career goal below, identify exactly 3 possible framework paths or technology stacks they could choose to achieve their goal.

Candidate Target Goal: ${goal}
Current Profile Skills: ["React", "JavaScript", "HTML", "CSS", "TypeScript"]

Active Resume Text:
"""
${resumeText}
"""

For this target goal, propose 3 alternative paths. For example:
- AI Engineer: Machine Learning Path, Deep Learning Path, NLP Path, MLOps Path.
- Full Stack: MERN Stack, Spring Boot Full Stack, .NET Full Stack.
- Cloud Engineer: AWS Path, Azure Path, GCP Path.

For each path, evaluate how well they align with their current skills and output a percentage score (e.g., "85%") in "alignmentScore".

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "paths": [
    {
      "pathName": "string",
      "pathDescription": "string",
      "alignmentScore": "string",
      "targetRole": "string"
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
    console.log("Parsed JSON Output:");
    console.log(JSON.stringify(result, null, 2));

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

    const list = getPathList(result);
    console.log(`Total detected paths: ${list.length}`);
    if (list.length > 0) {
      const first = list[0];
      console.log("Checking keys in first track item:");
      console.log("- pathName exists:", !!first.pathName, `(${first.pathName})`);
      console.log("- pathDescription exists:", !!first.pathDescription, `(${first.pathDescription})`);
      console.log("- alignmentScore exists:", !!first.alignmentScore, `(${first.alignmentScore})`);
      console.log("- targetRole exists:", !!first.targetRole, `(${first.targetRole})`);

      const pass = !!(first.pathName && first.pathDescription && first.alignmentScore && first.targetRole);
      console.log(`\nPath schema audit result: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
    } else {
      console.log("Path schema audit result: ❌ FAILED (Empty path list)");
    }
  } catch (err: any) {
    console.error("Path detection failed:", err.message);
  }
}

async function main() {
  await testPathDetection(resumeA, "Full Stack Developer");
}

main();
