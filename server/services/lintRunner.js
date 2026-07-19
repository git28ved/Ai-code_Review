const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');

/**
 * Maps ESLint severity numbers to string labels.
 */
const eslintSeverityMap = { 1: 'warning', 2: 'error' };

/**
 * Runs ESLint on a JS/TS temp file and returns normalized issues.
 * @param {string} filePath
 * @returns {Promise<Array<{line, rule, severity, message}>>}
 */
const runEslint = (filePath) => {
  return new Promise((resolve) => {
    // --no-eslintrc: ignore any local .eslintrc to use our inline config
    // --env es2021,node,browser: cover common globals
    const cmd = `npx eslint --no-config-lookup --rule '{"no-unused-vars":"warn","eqeqeq":"warn","no-console":"off","semi":["warn","always"],"prefer-const":"warn"}' --format json "${filePath}"`;

    exec(cmd, { timeout: 20000 }, (err, stdout, stderr) => {
      try {
        const results = JSON.parse(stdout || '[]');
        const issues = [];

        for (const file of results) {
          for (const msg of file.messages) {
            issues.push({
              line: msg.line || 0,
              rule: msg.ruleId || 'parse-error',
              severity: eslintSeverityMap[msg.severity] || 'warning',
              message: msg.message,
            });
          }
        }

        resolve(issues);
      } catch (_parseErr) {
        // ESLint itself failed (e.g. parse error) — return empty
        resolve([]);
      }
    });
  });
};

/**
 * Runs Pylint on a Python temp file and returns normalized issues.
 * @param {string} filePath
 * @returns {Promise<Array<{line, rule, severity, message}>>}
 */
const runPylint = (filePath) => {
  return new Promise((resolve) => {
    const cmd = `pylint "${filePath}" --output-format=json --score=no`;

    exec(cmd, { timeout: 20000 }, (err, stdout, stderr) => {
      try {
        const results = JSON.parse(stdout || '[]');
        const pylintSeverityMap = {
          E: 'error',
          F: 'error',
          W: 'warning',
          C: 'info',
          R: 'info',
        };

        const issues = results.map((msg) => ({
          line: msg.line || 0,
          rule: msg.message_id || msg.symbol || 'unknown',
          severity: pylintSeverityMap[msg.type] || 'info',
          message: msg.message,
        }));

        resolve(issues);
      } catch (_parseErr) {
        resolve([]);
      }
    });
  });
};

/**
 * Main entry point: writes code to a temp file, runs the appropriate
 * linter, parses results, cleans up the temp file.
 *
 * @param {string} code   - Source code string
 * @param {string} language - 'javascript' | 'typescript' | 'python'
 * @returns {Promise<Array<{line, rule, severity, message}>>}
 */
const runLinter = async (code, language) => {
  const extMap = {
    javascript: '.js',
    typescript: '.ts',
    python: '.py',
  };

  const ext = extMap[language] || '.js';
  const tmpFile = path.join(os.tmpdir(), `review_${uuidv4()}${ext}`);

  try {
    fs.writeFileSync(tmpFile, code, 'utf8');

    if (language === 'python') {
      return await runPylint(tmpFile);
    } else {
      return await runEslint(tmpFile);
    }
  } finally {
    // Always clean up — never leave temp files on disk
    try {
      fs.unlinkSync(tmpFile);
    } catch (_) {
      // silently ignore cleanup errors
    }
  }
};

module.exports = { runLinter };
