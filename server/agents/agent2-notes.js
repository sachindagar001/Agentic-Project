/**
 * Agent 2: Post-Lecture Notes Generator
 * Creates comprehensive study guide from transcript, beats, and curriculum
 */

const fs = require('fs');
const path = require('path');
const { sendChatRequest } = require('../services/openrouter');

// Load the system prompt
const PROMPT_PATH = path.join(__dirname, '../prompts/agent2-notes.txt');

function loadPrompt() {
    return fs.readFileSync(PROMPT_PATH, 'utf-8');
}

/**
 * Run Agent 2 to generate post-lecture notes
 * @param {string} apiKey - OpenRouter API key
 * @param {string} transcript - The lecture transcript
 * @param {string} beats - The beat sheet from Step 1
 * @param {string} curriculum - The course curriculum
 * @returns {Promise<string>} - The generated study guide
 */
async function runAgent2(apiKey, transcript, beats, curriculum) {
    const systemPrompt = loadPrompt();
    
    // Construct the user message with inputs
    const userMessage = `
Please create a comprehensive study guide using the following inputs.

=== COURSE CURRICULUM ===
${curriculum}

=== LECTURE TRANSCRIPT ===
${transcript}

=== BEAT SHEET FROM STEP 1 ===
${beats}

Now produce the study guide following the format specified in your instructions. Remember to use ONLY Lane A content (exclude Lane B logistics).
`;

    try {
        const response = await sendChatRequest(apiKey, systemPrompt, userMessage);
        return response;
    } catch (error) {
        throw new Error(`Agent 2 (Post-Lecture Notes) failed: ${error.message}`);
    }
}

module.exports = {
    runAgent2
};
