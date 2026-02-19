/**
 * Agent 4: Slide Outline Generator
 * Creates presentation slide outline from lecture materials
 */

const fs = require('fs');
const path = require('path');
const { sendChatRequest } = require('../services/openrouter');

// Load the system prompt
const PROMPT_PATH = path.join(__dirname, '../prompts/agent4-slides.txt');

function loadPrompt() {
    return fs.readFileSync(PROMPT_PATH, 'utf-8');
}

/**
 * Run Agent 4 to generate slide outline
 * @param {string} apiKey - OpenRouter API key
 * @param {string} transcript - The lecture transcript (for speaker cues)
 * @param {string} notes - The study guide notes (for bullets)
 * @param {string} beats - The beat sheet (for structure)
 * @returns {Promise<string>} - The generated slide outline
 */
async function runAgent4(apiKey, transcript, notes, beats) {
    const systemPrompt = loadPrompt();
    
    // Construct the user message with inputs
    const userMessage = `
Please create a slide deck outline using the following inputs.

=== LECTURE TRANSCRIPT (for speaker cues) ===
${transcript}

=== STUDY GUIDE NOTES (for bullets) ===
${notes}

=== BEAT SHEET (for structure) ===
${beats}

Now produce the slide outline following the format specified in your instructions. Remember:
- Audience: Beginner networking professionals
- Duration: 60 minutes
- Create exactly 8-12 slides
`;

    try {
        const response = await sendChatRequest(apiKey, systemPrompt, userMessage);
        return response;
    } catch (error) {
        throw new Error(`Agent 4 (Slide Outline) failed: ${error.message}`);
    }
}

module.exports = {
    runAgent4
};
