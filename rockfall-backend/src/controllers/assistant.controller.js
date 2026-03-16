const AIConversation = require('../models/mongodb/AIConversation');

// Simple AI assistant (mock responses for now - integrate real AI in Phase 3)
exports.chat = async (req, res, next) => {
  try {
    const { message } = req.body;

    // Find or create conversation
    let conversation = await AIConversation.findOne({
      userId: req.user.id,
      conversationStatus: 'ongoing',
    }).sort({ lastInteraction: -1 });

    if (!conversation) {
      conversation = await AIConversation.create({
        userId: req.user.id,
        messages: [],
      });
    }

    // Add user message
    conversation.messages.push({
      role: 'user',
      content: message,
    });

    // Generate mock response (replace with real AI later)
    const reply = generateMockResponse(message);

    // Add assistant message
    conversation.messages.push({
      role: 'assistant',
      content: reply,
    });

    conversation.lastInteraction = new Date();
    await conversation.save();

    res.json({ reply });
  } catch (error) {
    next(error);
  }
};

// Mock response generator (replace with real AI in Phase 3)
function generateMockResponse(message) {
  const lower = message.toLowerCase();

  if (lower.includes('evacuat')) {
    return 'In case of emergency, proceed to the nearest designated safe zone. Evacuation routes are marked in blue on the site map. Stay calm and follow your team leader\'s instructions.';
  }
  
  if (lower.includes('safety') || lower.includes('procedure')) {
    return 'Always wear required PPE including helmet, safety boots, and high-visibility vest. Report any hazards immediately to your supervisor. Never enter restricted zones without authorization.';
  }

  if (lower.includes('risk') || lower.includes('alert')) {
    return 'Current risk levels are displayed on your dashboard. Red zones indicate high risk - avoid these areas. Yellow zones require caution. Always check the risk map before starting work.';
  }

  if (lower.includes('equipment')) {
    return 'Required equipment includes: Hard hat, safety glasses, steel-toe boots, gloves, and high-visibility clothing. Additional equipment may be required based on your work assignment.';
  }

  return 'I\'m here to help with safety information, procedures, and risk guidance. Ask me about evacuation procedures, safety equipment, or current risk levels.';
}

// Get conversation history
exports.getHistory = async (req, res, next) => {
  try {
    const conversations = await AIConversation.find({ userId: req.user.id })
      .sort({ lastInteraction: -1 })
      .limit(10);

    res.json({ conversations });
  } catch (error) {
    next(error);
  }
};