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

async function testStartInterview(resumeText: string, goal: string, type: string, mode: string, label: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING COPILOT START FOR: ${label} (Goal: ${goal}, Type: ${type}, Mode: ${mode})`);
  console.log(`==================================================`);

  const prompt = `
You are an expert technical interviewer and HR coach.
Generate the first highly customized interview question for a candidate.

Target Role: ${goal}
Interview Type: ${type}
Candidate Resume Text:
"""
${resumeText}
"""

You must return valid raw JSON only. Follow the exact structure:
{
  "question": "string"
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
    console.error("Session start failed:", err.message);
  }
}

async function testTranslationAndEvaluation(question: string, answer: string, lang: string) {
  console.log(`\n==================================================`);
  console.log(`TESTING TRANSLATION AND EVALUATION (Lang: ${lang})`);
  console.log(`==================================================`);
  console.log(`Question: "${question}"`);
  console.log(`Answer: "${answer}"`);

  const prompt = `
You are an expert technical interviewer, professional recruiter, and coding coach.
Evaluate the candidate's answer to the question below, translate it to English if needed, and adaptively scale the next question's difficulty.

Target Role: Frontend Developer
Interview Type: Technical
Question Asked: "${question}"
Candidate's Submitted Answer: "${answer}"
Answer Language: ${lang}
Current Round: Question 2 of 5

Previous Rounds History: [{"order":1,"question":"${question}","score":85}]

Instructions:
1. Translation:
   - If "Answer Language" is NOT "English", translate the "Candidate's Submitted Answer" into English and output it under "originalAnswerTranslated".
   - If the language is English, just set "originalAnswerTranslated" to the candidate's answer.
2. Scoring:
   - Evaluate the English version of the answer out of 100 on:
     - "technicalScore"
     - "communicationScore"
     - "confidenceScore"
     - "problemSolvingScore"
     - "leadershipScore"
     - "completenessScore"
     - "industryReadinessScore"
     - "overallScore" (cumulative average)
3. Adaptive Next Question:
   - If this is NOT the final question:
     - Generate "nextQuestion".
     - Determine the next question's difficulty (Easy, Intermediate, Advanced) based on prior round scores.
     - You must output "nextQuestion" in the candidate's selected language (${lang}), AND append the English translation alongside it separated by two newlines. E.g.:
       "[${lang}]: <question>\\n\\n[English]: <question>"

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "technicalScore": number,
  "communicationScore": number,
  "confidenceScore": number,
  "problemSolvingScore": number,
  "leadershipScore": number,
  "completenessScore": number,
  "industryReadinessScore": number,
  "overallScore": number,
  "strengths": string[],
  "weaknesses": string[],
  "improvements": string[],
  "betterAnswerExample": string,
  "expectedConcepts": string,
  "nextQuestion": "string",
  "originalAnswerTranslated": "string"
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
    console.error("Translation evaluation failed:", err.message);
  }
}

async function main() {
  console.log("Starting Copilot Upgrades Validation Test...");

  // 1. Setup questions
  const qA = await testStartInterview(resumeA, "Frontend Developer", "Technical", "Voice", "Resume A");
  const qB = await testStartInterview(resumeB, "AI Engineer", "Technical", "Text", "Resume B");

  // 2. Multilingual translation & evaluation check
  // Question: Optimizing React performance
  // Answer (Hindi): "React optimization ke liye code splitting aur server side rendering use kar sakte hain."
  let evalRes = null;
  if (qA && qA.question) {
    evalRes = await testTranslationAndEvaluation(
      qA.question,
      "React optimization ke liye code splitting aur server side rendering use kar sakte hain.",
      "Hindi"
    );
  }

  console.log("\n==================================================");
  console.log("COPILOT UPGRADE VALIDATION SUMMARY:");
  console.log("==================================================");
  
  if (qA && qB && evalRes) {
    console.log("Resume A (Voice Mode) Question:", qA.question);
    console.log("Resume B (Text Mode) Question:", qB.question);
    
    console.log("\nHindi Original Input: 'React optimization ke liye code splitting aur server side rendering use kar sakte hain.'");
    console.log("Translated Output:", evalRes.originalAnswerTranslated);
    console.log("Overall Score:", evalRes.overallScore);
    console.log("Bilingual Next Question:", evalRes.nextQuestion);

    // Assertions
    const diffQuestions = qA.question !== qB.question;
    console.log("Questions differ dynamically based on resume profile:", diffQuestions);

    const isTranslated = evalRes.originalAnswerTranslated.toLowerCase().includes("code splitting") && 
                         (evalRes.originalAnswerTranslated.toLowerCase().includes("server side rendering") ||
                          evalRes.originalAnswerTranslated.toLowerCase().includes("server-side rendering"));
    console.log("Hindi answer translated to English successfully:", isTranslated);

    const isBilingualQuestion = evalRes.nextQuestion.includes("[Hindi]") && evalRes.nextQuestion.includes("[English]");
    console.log("Interviewer generated bilingual next question:", isBilingualQuestion);

    const pass = diffQuestions && isTranslated && isBilingualQuestion;
    console.log(`\nAI Interview Copilot Status: ${pass ? "✅ PASSED" : "❌ FAILED"}`);
  } else {
    console.log("Validation Failed: Could not get complete results from Groq.");
  }
}

main();
