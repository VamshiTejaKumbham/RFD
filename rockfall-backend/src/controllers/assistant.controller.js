const AIConversation = require('../models/mongodb/AIConversation');
const { generateResponse, getQuickResponse } = require('../services/gemini.service');

// AI Assistant chat endpoint
exports.chat = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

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
      contextData: {
        role: req.user.role,
        timestamp: new Date(),
      },
    });

    // Check for quick response first (faster for common queries)
    let reply;
    const quickReply = getQuickResponse(message);
    
    if (quickReply) {
      reply = quickReply;
    } else {
      // Generate AI response using Gemini
      const conversationHistory = conversation.messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Add context for better responses
      const context = {
        userRole: req.user.role,
        userName: req.user.fullName,
      };

      reply = await generateResponse(conversationHistory, context);
    }

    // Add assistant message
    conversation.messages.push({
      role: 'assistant',
      content: reply,
      contextData: {
        model: quickReply ? 'quick_response' : 'gemini-2.5-flash',
        timestamp: new Date(),
      },
    });

    // Keep only last 20 messages to avoid token limits
    if (conversation.messages.length > 20) {
      conversation.messages = conversation.messages.slice(-20);
    }

    conversation.lastInteraction = new Date();
    await conversation.save();

    res.json({ reply });
  } catch (error) {
    console.error('AI Assistant error:', error);
    
    // Return a graceful error message
    res.status(200).json({
      reply: 'I apologize, but I\'m having trouble processing your request right now. For immediate assistance, please contact your supervisor or safety officer. You can also check the risk map for current zone conditions.',
    });
  }
};

// Get conversation history
exports.getHistory = async (req, res, next) => {
  try {
    const conversations = await AIConversation.find({ userId: req.user.id })
      .sort({ lastInteraction: -1 })
      .limit(10)
      .select('messages lastInteraction conversationStatus');

    res.json({ conversations });
  } catch (error) {
    next(error);
  }
};

// Clear/End current conversation
exports.endConversation = async (req, res, next) => {
  try {
    await AIConversation.updateMany(
      { userId: req.user.id, conversationStatus: 'ongoing' },
      { conversationStatus: 'completed' }
    );

    res.json({ message: 'Conversation ended' });
  } catch (error) {
    next(error);
  }
};