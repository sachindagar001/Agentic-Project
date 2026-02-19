/**
 * OpenRouter API Service
 * Handles communication with the OpenRouter API for AI model access
 */

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'stepfun/step-3.5-flash:free';

/**
 * Send a chat completion request to OpenRouter
 * @param {string} apiKey - The OpenRouter API key
 * @param {string} systemPrompt - The system prompt for the AI
 * @param {string} userMessage - The user message/content to process
 * @returns {Promise<string>} - The AI response content
 */
async function sendChatRequest(apiKey, systemPrompt, userMessage) {
    const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'SD-WAN Lecture Pipeline'
        },
        body: JSON.stringify({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: userMessage
                }
            ],
            reasoning: {
                enabled: true
            }
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('Invalid response format from OpenRouter API');
    }

    return data.choices[0].message.content;
}

/**
 * Validate an API key by making a test request
 * @param {string} apiKey - The API key to validate
 * @returns {Promise<boolean>} - True if valid, false otherwise
 */
async function validateApiKey(apiKey) {
    try {
        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'SD-WAN Lecture Pipeline'
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    {
                        role: 'user',
                        content: 'Hello, this is a test. Please respond with "OK".'
                    }
                ]
            })
        });

        return response.ok;
    } catch (error) {
        return false;
    }
}

module.exports = {
    sendChatRequest,
    validateApiKey
};
