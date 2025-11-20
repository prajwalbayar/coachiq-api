const { google } = require('@ai-sdk/google');
const { generateText, streamText } = require('ai');

// Load environment variables
require('dotenv').config();


// Generate text (non-streaming)
async function generateAIText(prompt, options = {}) {
  try {    
    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      prompt,
      temperature: options.temperature || 0.7,
      maxTokens: options.maxTokens || 2048,
    });

    return { text, error: null };
  } catch (error) {
    console.error('AI generation error:', error);
    return { text: null, error: error.message };
  }
}

// Stream text (streaming response)
async function streamAIText(prompt, options = {}) {
  try {
    
    const result = await streamText({
      model: google("gemini-2.5-flash"),
      prompt, 
      temperature: options.temperature || 0.7,
      maxTokens: options.maxTokens || 2048,
    });

    return { stream: result.textStream, error: null };
  } catch (error) {
    console.error('AI streaming error:', error);
    return { stream: null, error: error.message };
  }
}

module.exports = {
  generateAIText,
  streamAIText,
};

