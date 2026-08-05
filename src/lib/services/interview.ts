import { db } from "@/db/client";
import { generateContent } from "@/lib/ai/groq";
import { logActivity } from "./activity";

export async function getUserSessions(userId: string) {
  try {
    return await db.interviewSession.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("[Interview Service Error] Query sessions failed:", error);
    return [];
  }
}

export async function getSessionDetails(userId: string, sessionId: string) {
  try {
    return await db.interviewSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        questions: {
          orderBy: { order: "asc" },
        },
      },
    });
  } catch (error) {
    console.error("[Interview Details Service Error] Query details failed:", error);
    return null;
  }
}

export async function startInterviewSession(
  userId: string,
  resumeId: string,
  targetRole: string,
  interviewType: string,
  interviewMode: string = "Text"
) {
  // 1. Fetch Candidate Context in parallel
  const [resume, profile, readiness, roadmap] = await Promise.all([
    db.resume.findUnique({
      where: { id: resumeId },
    }),
    db.profile.findUnique({
      where: { userId },
      include: { skills: { include: { skill: true } } },
    }),
    db.placementReadiness.findFirst({
      where: { userId, resumeId },
      orderBy: { createdAt: "desc" },
    }),
    db.roadmap.findFirst({
      where: { userId, resumeId },
      include: { milestones: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!resume || !resume.resumeText) {
    throw new Error("Resume document not found or lacks extracted text.");
  }

  const skillsList = profile?.skills?.map((s) => s.skill.name) || [];
  const missingSkills = readiness?.missingSkills ? JSON.parse(JSON.stringify(readiness.missingSkills)) : [];
  const missingTopics = readiness?.missingTopics ? JSON.parse(JSON.stringify(readiness.missingTopics)) : [];

  // 2. Prompt Groq for the First Question
  const prompt = `
You are an expert technical interviewer and HR coach.
Your job is to generate the first highly customized interview question for a candidate.

Target Role: ${targetRole}
Interview Type: ${interviewType} (Technical, HR, Behavioral, Project Discussion, Mixed)
Candidate Skills: ${JSON.stringify(skillsList)}
Placement Gaps to focus on: Skills: ${JSON.stringify(missingSkills)}, CS Concepts: ${JSON.stringify(missingTopics)}

Candidate Resume Text:
"""
${resume.resumeText}
"""

Instructions:
- Look at the candidate's targetRole, resume text, and placement readiness gaps.
- If Technical: Ask a conceptual coding question or stack optimization question based on their skills (e.g. React hooks, TensorFlow model shapes, Docker networking).
- If HR: Ask a typical HR question (e.g. "Tell me about yourself", "Why should we hire you").
- If Behavioral: Ask a situation-handling question (e.g. "Describe a conflict in your team", "Tell me about a tight deadline").
- If Project Discussion: Ask a deep technical detail question about a specific project mentioned in their resume (e.g. architecture, scaling, packages chosen).
- If Mixed: Combine any of the above.
- Make the question direct, professional, and clear.

You must return valid raw JSON only. Follow the exact keys listed in the JSON structure below. No markdown wrappers, no backticks, no markdown code blocks, and no extra text.

JSON Response Schema (Strictly follow this structure):
{
  "question": "string"
}
`;

  const responseText = await generateContent(prompt, true);
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let parsed: { question: string };
  try {
    parsed = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Interview Start] JSON parsing failed. Clean response was:", cleanJson);
    throw new Error("Groq failed to generate a valid starting question. Please try again.");
  }

  if (!parsed.question || parsed.question.trim().length === 0) {
    throw new Error("Groq returned an empty starting question.");
  }

  // 3. Create Session and first Question
  const session = await db.$transaction(
    async (tx) => {
      const s = await tx.interviewSession.create({
        data: {
          userId,
          resumeId,
          targetRole,
          interviewType,
          interviewMode,
        },
      });

      await tx.interviewQuestion.create({
        data: {
          sessionId: s.id,
          question: parsed.question,
          order: 1,
        },
      });

      return s;
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  return session;
}

interface EvaluationResult {
  technicalScore: number;
  communicationScore: number;
  confidenceScore: number;
  problemSolvingScore: number;
  leadershipScore: number;
  completenessScore: number;
  industryReadinessScore: number;
  overallScore: number;
  strengths: string[];
  weaknesses: string[];
  improvements: string[];
  betterAnswerExample: string;
  expectedConcepts: string;
  nextQuestion: string;
  originalAnswerTranslated: string;
}

export async function submitAnswerAndGetNext(
  userId: string,
  sessionId: string,
  questionId: string,
  userAnswer: string,
  userLanguage: string = "English"
) {
  // 1. Fetch Session & Current Question details
  const session = await db.interviewSession.findFirst({
    where: { id: sessionId, userId },
    include: { questions: { orderBy: { order: "asc" } } },
  });

  if (!session) {
    throw new Error("Interview session not found or unauthorized access.");
  }

  const currentQuestion = session.questions.find((q) => q.id === questionId);
  if (!currentQuestion) {
    throw new Error("Active question not found in this session.");
  }

  const orderIndex = currentQuestion.order;
  const isFinalQuestion = orderIndex >= 5;

  const history = session.questions
    .filter((q) => q.userAnswer !== null)
    .map((q) => ({
      order: q.order,
      question: q.question,
      score: q.score,
    }));

  // 2. Prompt Groq for Translation, Evaluation & Adaptive Next Question
  const prompt = `
You are an expert technical interviewer, professional recruiter, and coding coach.
Evaluate the candidate's answer to the question below, translate it to English if needed, and adaptively scale the next question's difficulty.

Target Role: ${session.targetRole}
Interview Type: ${session.interviewType}
Question Asked: "${currentQuestion.question}"
Candidate's Submitted Answer: "${userAnswer || "(No answer provided)"}"
Answer Language: ${userLanguage}
Current Round: Question ${orderIndex} of 5

Previous Rounds History: ${JSON.stringify(history)}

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
   - If this is NOT the final question (Current Round < 5):
     - Generate "nextQuestion".
     - Determine the next question's difficulty (Easy, Intermediate, Advanced) based on prior round scores. If average scores are >80%, increase difficulty (Intermediate or Advanced). If <60%, keep it Easy.
     - You must output "nextQuestion" in the candidate's selected language (${userLanguage}), AND append the English translation alongside it separated by two newlines. E.g.:
       "[${userLanguage}]: <question>\n\n[English]: <question>"
       (If the language is English, just write it once in English).
   - If this is the final question (Current Round = 5):
     - Return "COMPLETED" for "nextQuestion".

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

  const responseText = await generateContent(prompt, true);
  let cleanJson = responseText.trim();
  if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson
      .replace(/^```json\s*/i, "")
      .replace(/```$/, "")
      .trim();
  }

  let evalResult: EvaluationResult;
  try {
    evalResult = JSON.parse(cleanJson);
  } catch (err) {
    console.error("[Interview Submit] JSON parsing failed. Clean response was:", cleanJson);
    throw new Error("Failed to evaluate your answer. Please try again.");
  }

  // Safe checks & type coercion
  const score = Math.min(Math.max(Math.round(Number(evalResult.overallScore) || 50), 0), 100);
  const tech = Math.min(Math.max(Math.round(Number(evalResult.technicalScore) || 50), 0), 100);
  const comm = Math.min(Math.max(Math.round(Number(evalResult.communicationScore) || 50), 0), 100);
  const conf = Math.min(Math.max(Math.round(Number(evalResult.confidenceScore) || 50), 0), 100);
  const prob = Math.min(Math.max(Math.round(Number(evalResult.problemSolvingScore) || 50), 0), 100);
  const lead = Math.min(Math.max(Math.round(Number(evalResult.leadershipScore) || 50), 0), 100);
  const comp = Math.min(Math.max(Math.round(Number(evalResult.completenessScore) || 50), 0), 100);
  const ind = Math.min(Math.max(Math.round(Number(evalResult.industryReadinessScore) || 50), 0), 100);

  const aiFeedbackJson = {
    technicalScore: tech,
    communicationScore: comm,
    confidenceScore: conf,
    problemSolvingScore: prob,
    leadershipScore: lead,
    completenessScore: comp,
    industryReadinessScore: ind,
    strengths: evalResult.strengths || [],
    weaknesses: evalResult.weaknesses || [],
    improvements: evalResult.improvements || [],
    betterAnswerExample: evalResult.betterAnswerExample || "No example provided.",
    expectedConcepts: evalResult.expectedConcepts || "No specific concepts requested.",
    originalLanguage: userLanguage,
  };

  // 3. Update active question and save next question in transaction
  const resultData = await db.$transaction(
    async (tx) => {
      // A. Update current question answer & feedback
      await tx.interviewQuestion.update({
        where: { id: questionId },
        data: {
          userAnswer: evalResult.originalAnswerTranslated || userAnswer,
          userAnswerOriginal: userAnswer,
          userAnswerTranslated: evalResult.originalAnswerTranslated || userAnswer,
          userLanguage: userLanguage,
          aiFeedback: aiFeedbackJson as any,
          score,
        },
      });

      let nextQuestionRecord = null;
      // B. Create next question if not finalized
      if (!isFinalQuestion && evalResult.nextQuestion !== "COMPLETED") {
        nextQuestionRecord = await tx.interviewQuestion.create({
          data: {
            sessionId,
            question: evalResult.nextQuestion,
            order: orderIndex + 1,
          },
        });
      }

      return { nextQuestionRecord };
    },
    {
      maxWait: 10000,
      timeout: 60000,
    }
  );

  return {
    evaluation: aiFeedbackJson,
    overallScore: score,
    isFinalQuestion,
    nextQuestionId: resultData.nextQuestionRecord?.id || null,
    nextQuestionText: resultData.nextQuestionRecord?.question || null,
  };
}

export async function finalizeSession(userId: string, sessionId: string) {
  // 1. Fetch all session questions
  const session = await db.interviewSession.findFirst({
    where: { id: sessionId, userId },
    include: { questions: true },
  });

  if (!session) {
    throw new Error("Interview session not found.");
  }

  // Filter only answered questions (i.e. those with userAnswer)
  const answered = session.questions.filter((q) => q.userAnswer !== null);

  if (answered.length === 0) {
    return session;
  }

  let totalScore = 0;
  let totalTech = 0;
  let totalComm = 0;
  let totalConf = 0;

  answered.forEach((q) => {
    totalScore += q.score;
    const feedback = q.aiFeedback ? JSON.parse(JSON.stringify(q.aiFeedback)) : {};
    totalTech += Number(feedback.technicalScore) || 50;
    totalComm += Number(feedback.communicationScore) || 50;
    totalConf += Number(feedback.confidenceScore) || 50;
  });

  const count = answered.length;
  const avgOverall = Math.round(totalScore / count);
  const avgTech = Math.round(totalTech / count);
  const avgComm = Math.round(totalComm / count);
  const avgConf = Math.round(totalConf / count);

  // 2. Update session overall scores
  const updatedSession = await db.interviewSession.update({
    where: { id: sessionId },
    data: {
      overallScore: avgOverall,
      technicalScore: avgTech,
      communicationScore: avgComm,
      confidenceScore: avgConf,
    },
  });

  // 3. Log Activity
  await logActivity(
    userId,
    "INTERVIEW_COMPLETED",
    `Completed ${session.interviewType} Interview for role: ${session.targetRole}. Overall score: ${avgOverall}%`
  );

  return updatedSession;
}
