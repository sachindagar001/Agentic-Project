/**
 * Agent 3: HTML Converter
 * Converts markdown study guide to semantic HTML
 */

const fs = require('fs');
const path = require('path');
const { sendChatRequest } = require('../services/openrouter');

// Load the system prompt
const PROMPT_PATH = path.join(__dirname, '../prompts/agent3-html.txt');

function loadPrompt() {
    return fs.readFileSync(PROMPT_PATH, 'utf-8');
}

/**
 * Run Agent 3 to convert notes to HTML
 * @param {string} apiKey - OpenRouter API key
 * @param {string} notes - The study guide notes from Step 2
 * @returns {Promise<string>} - The generated HTML content
 */
async function runAgent3(apiKey, notes) {
    const systemPrompt = loadPrompt();
    
    // Construct the user message with inputs
    const userMessage = `
Please convert the following study guide to clean, semantic HTML.

=== STUDY GUIDE (MARKDOWN) ===
${notes}

Now convert this to HTML following the format specified in your instructions. Remember:
1. Output MUST start with <main and end with </main>
2. NO markdown artifacts
3. Include inline CSS for styling
`;

    try {
        const response = await sendChatRequest(apiKey, systemPrompt, userMessage);
        return response;
    } catch (error) {
        throw new Error(`Agent 3 (HTML Converter) failed: ${error.message}`);
    }
}

module.exports = {
    runAgent3
};
