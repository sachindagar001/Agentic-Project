/**
 * Agent 5: Lab Designer
 * Identifies and creates hands-on lab exercises from lecture materials
 */

const fs = require('fs');
const path = require('path');
const { sendChatRequest } = require('../services/openrouter');

// Load the system prompt
const PROMPT_PATH = path.join(__dirname, '../prompts/agent5-labs.txt');

function loadPrompt() {
    return fs.readFileSync(PROMPT_PATH, 'utf-8');
}

/**
 * Run Agent 5 to generate lab exercises
 * @param {string} apiKey - OpenRouter API key
 * @param {string} transcript - The lecture transcript
 * @param {string} beats - The beat sheet from Step 1
 * @param {string} notes - The study guide notes from Step 2
 * @returns {Promise<string>} - The generated lab exercises or "no labs" message
 */
async function runAgent5(apiKey, transcript, beats, notes) {
    const systemPrompt = loadPrompt();
    
    // Construct the user message with inputs
    const userMessage = `
Please analyze the following materials to identify hands-on lab exercises.

=== LECTURE TRANSCRIPT ===
${transcript}

=== BEAT SHEET ===
${beats}

=== STUDY GUIDE NOTES ===
${notes}

Now analyze the transcript for hands-on commands and configuration steps. Remember:
- If fewer than 5 related commands are found, output EXACTLY: "No hands-on lab exercises were identified in this transcript."
- If 5+ commands are found, create Exercise 1A with topology and commands.
`;

    try {
        const response = await sendChatRequest(apiKey, systemPrompt, userMessage);
        return response;
    } catch (error) {
        throw new Error(`Agent 5 (Lab Designer) failed: ${error.message}`);
    }
}

module.exports = {
    runAgent5
};
