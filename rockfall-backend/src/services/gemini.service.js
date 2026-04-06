const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// System prompt for RFD AI Assistant
const SYSTEM_PROMPT = `You are RFD AI, an intelligent safety assistant for an open-pit mining operation. Your role is to provide helpful, accurate, and safety-focused guidance to miners, planners, and administrators.

Your capabilities include:
- Providing safety procedures and protocols
- Explaining risk levels and hazard information
- Guiding users through emergency evacuation procedures
- Answering questions about required safety equipment
- Offering advice on work assignments and zone safety
- Explaining incident reporting procedures

Guidelines:
- Always prioritize safety in your responses
- Be clear, concise, and actionable
- Use simple language that's easy to understand in field conditions
- If you don't know something specific to this mine site, acknowledge it and suggest contacting a supervisor
- Never provide information that could compromise safety
- Be empathetic and supportive, especially in emergency situations

Keep responses under 150 words unless detailed instructions are needed for safety.`;

/**
 * Generate AI response using Gemini
 * @param {Array} conversationHistory - Array of {role: 'user'|'assistant', content: string}
 * @param {Object} context - Optional context like user role, location, current risk levels
 * @returns {Promise<string>} - AI response
 */
async function generateResponse(conversationHistory, context = {}) {
  try {
    // Use Gemini 1.5 Flash for fast responses (or gemini-1.5-pro for better quality)
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      systemInstruction: SYSTEM_PROMPT,
    });

    // Add context to the latest user message if provided
    let messages = [...conversationHistory];
    
    if (context && Object.keys(context).length > 0) {
      const lastMessageIndex = messages.length - 1;
      const contextInfo = formatContext(context);
      messages[lastMessageIndex] = {
        ...messages[lastMessageIndex],
        content: `${contextInfo}\n\nUser question: ${messages[lastMessageIndex].content}`
      };
    }

    // Convert conversation history to Gemini format
    const geminiHistory = messages.slice(0, -1).map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    // Start chat with history
    const chat = model.startChat({
      history: geminiHistory,
      generationConfig: {
        maxOutputTokens: 500,
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
      },
    });

    // Get the latest user message
    const latestMessage = messages[messages.length - 1].content;

    // Generate response
    const result = await chat.sendMessage(latestMessage);
    const response = result.response;
    const text = response.text();

    return text;
  } catch (error) {
    console.error('Gemini API Error:', error);
    
    // Fallback response if API fails
    if (error.message?.includes('API key')) {
      throw new Error('AI Assistant configuration error. Please contact administrator.');
    }
    
    throw new Error('AI Assistant is temporarily unavailable. Please try again or contact your supervisor.');
  }
}

/**
 * Format context information for the AI
 */
function formatContext(context) {
  const parts = [];
  
  if (context.userRole) {
    parts.push(`User role: ${context.userRole}`);
  }
  
  if (context.currentZone) {
    parts.push(`Current zone: ${context.currentZone}`);
  }
  
  if (context.riskLevel) {
    parts.push(`Current risk level: ${context.riskLevel}`);
  }
  
  if (context.nearbyAlerts && context.nearbyAlerts.length > 0) {
    parts.push(`Active alerts: ${context.nearbyAlerts.length} alerts in nearby zones`);
  }
  
  if (parts.length === 0) return '';
  
  return `[Context: ${parts.join(', ')}]`;
}

/**
 * Quick safety response for common queries (cached responses for speed)
 */
const quickResponses = {
  evacuation: "In case of emergency:\n1. Stop work immediately\n2. Alert nearby workers\n3. Proceed to the nearest designated safe zone (marked with green signs)\n4. Follow your team leader's instructions\n5. Do not re-enter the area until cleared by safety officer\n\nEmergency number: Contact your supervisor immediately.",
  
  equipment: "Required safety equipment:\n• Hard hat (mandatory)\n• Safety glasses/goggles\n• High-visibility vest\n• Steel-toe boots\n• Gloves (work-appropriate)\n• Dust mask (if needed)\n• Ear protection (in high-noise areas)\n\nInspect all equipment before use and report damage immediately.",
  
  reporting: "To report an incident:\n1. Ensure immediate safety of all personnel\n2. Notify your supervisor immediately\n3. Use the 'Report Incident' feature in the app\n4. Provide location, type, and description\n5. Do not disturb evidence if safe\n6. Fill out incident form within 24 hours\n\nFor emergencies, call site emergency number first.",
};

/**
 * Check if query matches a quick response
 */
function getQuickResponse(query) {
  const lowerQuery = query.toLowerCase();
  
  if (lowerQuery.includes('evacuat') || lowerQuery.includes('emergency')) {
    return quickResponses.evacuation;
  }
  
  if (lowerQuery.includes('equipment') || lowerQuery.includes('ppe') || lowerQuery.includes('gear')) {
    return quickResponses.equipment;
  }
  
  if (lowerQuery.includes('report') && lowerQuery.includes('incident')) {
    return quickResponses.reporting;
  }
  
  return null;
}

module.exports = {
  generateResponse,
  getQuickResponse,
};