/**
 * Agent 1: Teaching Beats Generator
 * Analyzes transcript and curriculum to produce a beat sheet
 */

const fs = require('fs');
const path = require('path');
const { sendChatRequest } = require('../services/openrouter');

// Load the system prompt
const PROMPT_PATH = path.join(__dirname, '../prompts/agent1-beats.txt');

function loadPrompt() {
    return fs.readFileSync(PROMPT_PATH, 'utf-8');
}

/**
 * Run Agent 1 to generate teaching beats
 * @param {string} apiKey - OpenRouter API key
 * @param {string} transcript - The lecture transcript
 * @param {string} curriculum - The course curriculum
 * @returns {Promise<string>} - The generated beat sheet
 */
async function runAgent1(apiKey, transcript, curriculum) {
    const systemPrompt = loadPrompt();
    
    // Construct the user message with inputs
    const userMessage = `
Please analyze the following lecture transcript and course curriculum to produce a beat sheet.

=== COURSE CURRICULUM ===
${curriculum}

=== LECTURE TRANSCRIPT ===
${transcript}

Now produce the beat sheet following the format specified in your instructions.
`;

    try {
        const response = await sendChatRequest(apiKey, systemPrompt, userMessage);
        return response;
    } catch (error) {
        throw new Error(`Agent 1 (Teaching Beats) failed: ${error.message}`);
    }
}

module.exports = {
    runAgent1
};
