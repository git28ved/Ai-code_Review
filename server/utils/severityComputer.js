/**
 * Computes overall severity from static analysis + AI bug count.
 *
 * Logic:
 *  - Any lint 'error' OR 3+ AI bugs → 'high'
 *  - Any lint 'warning' OR 1-2 AI bugs OR 3+ code smells → 'medium'
 *  - Otherwise → 'low'
 *
 * @param {Array} staticIssues - normalized lint results
 * @param {Object} aiReview    - Gemini review object
 * @returns {'low' | 'medium' | 'high'}
 */
const computeSeverity = (staticIssues, aiReview) => {
  const hasErrors = staticIssues.some((i) => i.severity === 'error');
  const hasWarnings = staticIssues.some((i) => i.severity === 'warning');

  const bugCount = Array.isArray(aiReview?.bugs) ? aiReview.bugs.length : 0;
  const smellCount = Array.isArray(aiReview?.codeSmells) ? aiReview.codeSmells.length : 0;

  if (hasErrors || bugCount >= 3) return 'high';
  if (hasWarnings || bugCount >= 1 || smellCount >= 3) return 'medium';
  return 'low';
};

module.exports = { computeSeverity };
