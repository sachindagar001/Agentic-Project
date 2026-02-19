/**
 * Agent 6: Quiz Generator
 * Creates comprehensive quiz with questions and answer key
 */

const fs = require('fs');
const path = require('path');
const { sendChatRequest } = require('../services/openrouter');

// Load the system prompt
const PROMPT_PATH = path.join(__dirname, '../prompts/agent6-quiz.txt');

function loadPrompt() {
    return fs.readFileSync(PROMPT_PATH, 'utf-8');
}

/**
 * Run Agent 6 to generate quiz
 * @param {string} apiKey - OpenRouter API key
 * @param {string} beats - The beat sheet from Step 1
 * @param {string} notes - The study guide notes from Step 2
 * @param {string} transcript - The lecture transcript
 * @returns {Promise<string>} - The generated quiz with answer key
 */
async function runAgent6(apiKey, beats, notes, transcript) {
    const systemPrompt = loadPrompt();
    
    // Construct the user message with inputs
    const userMessage = `
Please create a comprehensive quiz using the following materials.

=== BEAT SHEET ===
${beats}

=== STUDY GUIDE NOTES ===
${notes}

=== LECTURE TRANSCRIPT ===
${transcript}

Now create the quiz following the format specified in your instructions. Remember:
- Create 6-10 questions
- Use mixed question types (Multiple Choice, True/False, Fill in the Blank)
- Mix the question order (don't follow lecture sequence)
- Include SECTION 1: QUIZ and SECTION 2: ANSWER KEY
`;

    try {
        const response = await sendChatRequest(apiKey, systemPrompt, userMessage);
        return response;
    } catch (error) {
        throw new Error(`Agent 6 (Quiz Generator) failed: ${error.message}`);
    }
}

module.exports = {
    runAgent6
};
