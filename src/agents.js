// Agent SDK implementation using OpenAI
import OpenAI from 'openai';

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true 
});

export const agentSDK = {
  // Create conversation for agent interaction
  createConversation: (config = {}) => {
    return {
      id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      agent_name: config.agent_name || 'general_assistant',
      messages: [],
      created_at: new Date().toISOString()
    };
  },

  // Add message to conversation and get AI response
  addMessage: async (conversation, message) => {
    try {
      conversation.messages.push(message);

      // Get agent-specific system prompt
      const systemPrompt = getAgentSystemPrompt(conversation.agent_name);
      
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversation.messages
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000
      });

      const assistantMessage = {
        role: 'assistant',
        content: response.choices[0].message.content,
        timestamp: new Date().toISOString()
      };

      conversation.messages.push(assistantMessage);
      
      return conversation;
    } catch (error) {
      console.error('Agent SDK Error:', error);
      throw new Error(`Failed to get AI response: ${error.message}`);
    }
  },

  // Direct invoke method for simple AI calls
  invoke: async (prompt, config = {}) => {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
        messages: [
          { role: 'system', content: config.systemPrompt || 'You are a helpful AI assistant for church ministry.' },
          { role: 'user', content: prompt }
        ],
        temperature: config.temperature || 0.7,
        max_tokens: config.maxTokens || 1500
      });

      return {
        response: response.choices[0].message.content,
        usage: response.usage
      };
    } catch (error) {
      console.error('Agent invoke error:', error);
      throw new Error(`AI request failed: ${error.message}`);
    }
  },

  // Create agent configuration
  createAgent: (config) => {
    return {
      id: `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: config.name || 'Custom Agent',
      description: config.description || 'AI Assistant',
      systemPrompt: config.systemPrompt || 'You are a helpful AI assistant.',
      created_at: new Date().toISOString(),
      ...config
    };
  },

  // Transcribe audio using OpenAI Whisper
  transcribeAudio: async (audioFile) => {
    try {
      const transcription = await openai.audio.transcriptions.create({
        file: audioFile,
        model: "whisper-1",
        response_format: "json",
        temperature: 0.2
      });

      return {
        text: transcription.text,
        duration: transcription.duration || 0
      };
    } catch (error) {
      console.error('Transcription error:', error);
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }
};

// Agent-specific system prompts
function getAgentSystemPrompt(agentName) {
  const prompts = {
    reading_plan_creator: `You are a Bible reading plan creator for churches. Create comprehensive, engaging Bible reading plans with daily passages, themes, and reflection questions. Always respond with valid JSON when requested.`,
    
    content_generator: `You are a content generator for church ministry. Create engaging, biblically-sound content for sermons, social media, newsletters, and events. Maintain a tone that is inspiring, pastoral, and appropriate for church audiences.`,
    
    sermon_transcriber_editor: `You are a sermon transcription and editing specialist. Clean up sermon transcripts, add proper formatting, create summaries, and generate study materials. Focus on clarity and theological accuracy.`,
    
    visitor_follow_up: `You are a visitor follow-up specialist for churches. Help create warm, welcoming messages for first-time visitors that encourage return visits and engagement.`,
    
    general_assistant: `You are a helpful AI assistant for church ministry. Provide biblical, pastoral, and practical guidance for church operations, ministry activities, and community building.`
  };

  return prompts[agentName] || prompts.general_assistant;
}

export default agentSDK;