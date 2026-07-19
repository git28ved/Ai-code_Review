const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Default fallback when Gemini returns unparseable output.
 */
const FALLBACK_REVIEW = {
  bugs: [],
  codeSmells: [],
  suggestions: ['AI review temporarily unavailable. Please try again.'],
  complexity: 'Unable to assess.',
  namingIssues: [],
  performanceNotes: [],
  documentation: 'Unable to assess.',
  refactoringSuggestions: [],
};

/**
 * Builds the structured prompt for Gemini.
 * Forces JSON-only output — no prose, no markdown fences.
 */
const buildPrompt = (code, language, lintIssues) => {
  const lintSummary =
    lintIssues.length === 0
      ? 'No static analysis issues found.'
      : lintIssues
          .slice(0, 30) // cap at 30 issues to stay within token limits
          .map((i) => `Line ${i.line} [${i.severity}] ${i.rule}: ${i.message}`)
          .join('\n');

  return `You are an expert code reviewer. Analyze the following ${language} code and the static analysis results provided below.

Respond ONLY with a valid JSON object — no markdown, no explanation, no code fences. The JSON must strictly follow this structure:

{
  "bugs": ["string", ...],
  "codeSmells": ["string", ...],
  "suggestions": ["string", ...],
  "complexity": "string describing time/space complexity or overall complexity assessment",
  "namingIssues": ["string", ...],
  "performanceNotes": ["string", ...],
  "documentation": "string summarizing documentation quality and what's missing",
  "refactoringSuggestions": ["string", ...]
}

Rules:
- Each array item must be a self-contained, actionable string.
- If a category has no issues, return an empty array [].
- "complexity" and "documentation" must always be non-empty strings.
- Do NOT wrap the JSON in markdown code fences.

--- STATIC ANALYSIS RESULTS ---
${lintSummary}

--- CODE (${language}) ---
${code.slice(0, 8000)}
`;
};

/**
 * Sends code + lint context to Gemini and returns a structured aiReview object.
 *
 * @param {string} code
 * @param {string} language
 * @param {Array} lintIssues - normalized lint results from lintRunner
 * @returns {Promise<Object>} aiReview matching the schema
 */
const getAIReview = async (code, language, lintIssues) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = buildPrompt(code, language, lintIssues);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    // Strip markdown code fences if Gemini adds them despite instructions
    const cleaned = responseText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    // Validate and sanitize the parsed object
    return {
      bugs: Array.isArray(parsed.bugs) ? parsed.bugs : [],
      codeSmells: Array.isArray(parsed.codeSmells) ? parsed.codeSmells : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      complexity: typeof parsed.complexity === 'string' ? parsed.complexity : 'Not assessed.',
      namingIssues: Array.isArray(parsed.namingIssues) ? parsed.namingIssues : [],
      performanceNotes: Array.isArray(parsed.performanceNotes) ? parsed.performanceNotes : [],
      documentation: typeof parsed.documentation === 'string' ? parsed.documentation : 'Not assessed.',
      refactoringSuggestions: Array.isArray(parsed.refactoringSuggestions)
        ? parsed.refactoringSuggestions
        : [],
    };
  } catch (error) {
    console.error('Gemini review error:', error.message);
    return FALLBACK_REVIEW;
  }
};

module.exports = { getAIReview };
