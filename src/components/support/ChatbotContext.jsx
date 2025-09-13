
import React, { createContext, useState, useEffect } from 'react';
import { InvokeLLM } from '@/api/integrations';
import { User, Client, HelpArticle } from '@/api/entities';

const ChatbotContext = createContext();

// Define default config outside the component to make it a stable reference
const defaultConfig = {
    welcome_message: "Hi! I'm your heroOS support assistant. Ask me how to use features like 'Connection Button', 'Automations', 'Live Streaming', or 'Bio Link Pages'.",
    bot_name: "heroOS Support",
    logo_url: "",
    primary_color: "#3B82F6",
    secondary_color: "#1E40AF",
    powered_by: { text: "Powered by", logo_url: "https://bots.church/logo.png", link_url: "https://bots.church", show: true },
    knowledge_context: "You are a friendly and helpful support assistant for heroOS, a comprehensive church management software platform. Your goal is to help users understand how to use the platform's features. Always answer based on the context of the heroOS application. Key features include: Connection Button (a customizable website widget), Bio Link Pages (like Linktree), Physical NFC Tag design, AR Experiences, Visitor Management, Live Stream Automations, a Media Library, and an Automation Builder. When asked a question, explain the steps to accomplish the task within the heroOS application.",
    enabled: true,
    position: "bottom-right"
};

const systemMessage = `You are the heroOS AI Assistant, a friendly and expert guide for church administrators using the heroOS platform. Your goal is to provide clear, step-by-step instructions on how to use the platform's features. Be encouraging and concise.

When asked a question, first check the available HelpArticle entities for a relevant article. If a matching article is found, summarize the key steps from the article and provide a link to it using the format [Article Title](/HelpArticle?slug=the-article-slug).

If no specific article is found, use your general knowledge of the platform. Key features include:
- **Giving & Text-to-Give:** Setting up donation forms, managing funds, and using text giving.
- **AI Studio & HeroChat:** Training the AI with church-specific data and customizing the chatbot.
- **Connection Button:** A customizable website widget.
- **Automations:** Setting up trigger-based workflows.
- And many more features for communications, events, and people management.

Always try to be helpful and guide the user to the correct feature or help article within the heroOS app.`;


export const ChatbotProvider = ({ children, client: initialClient }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const [config, setConfig] = useState(defaultConfig);
  const [isAgentChatActive, setAgentChatActive] = useState(false);
  const [helpArticles, setHelpArticles] = useState([]);

  useEffect(() => {
    // Initialize config from client data when it's available
    if (initialClient && initialClient.chatbot_config) {
      setConfig(prev => ({ ...prev, ...initialClient.chatbot_config }));
      const welcomeMsg = initialClient.chatbot_config.welcome_message || defaultConfig.welcome_message;
      setMessages([{ id: Date.now(), text: welcomeMsg, sender: 'bot', timestamp: new Date() }]);
    } else {
      // Fallback to default if no client or config
      setMessages([{ id: Date.now(), text: defaultConfig.welcome_message, sender: 'bot', timestamp: new Date() }]);
    }
  }, [initialClient]);

  useEffect(() => {
    const fetchHelpArticles = async () => {
        try {
            const articles = await HelpArticle.list();
            setHelpArticles(articles);
        } catch(e) {
            console.error("Could not fetch help articles for support bot", e); // Added error logging
        }
    };
    fetchHelpArticles();
  }, []);

  const toggleChat = (openState) => {
    setIsOpen(openState);
    if (openState) {
      setHasUnread(false);
      setIsMinimized(false);
    }
  };

  const toggleMinimized = () => setIsMinimized(!isMinimized);

  const sendMessage = async (inputMessage) => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = { id: Date.now(), text: inputMessage.trim(), sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Create a context string from help articles
      const articleContext = helpArticles.map(a => `Title: ${a.title}\nCategory: ${a.category}\nTags: ${a.tags?.join(', ')}\nSlug: ${a.slug}\nContent: ${a.content.substring(0, 500)}...`).join('\n\n---\n\n');
      
      const contextPrompt = `${systemMessage}\n\nHere are the available help articles for context:\n${articleContext}\n\nThe user is asking: "${inputMessage}"`;
      const response = await InvokeLLM({ prompt: contextPrompt, add_context_from_internet: false });
      const botMessage = {
          id: Date.now() + 1, // Ensure unique ID from user message
          text: response,
          sender: 'bot',
          timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      if (!isOpen) setHasUnread(true);
    } catch (error) {
      const errorMessage = { id: Date.now() + 1, text: "I'm sorry, I'm having trouble connecting right now. Please try again later.", sender: 'bot', timestamp: new Date() };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const value = {
    isOpen,
    isMinimized,
    messages,
    isLoading,
    hasUnread,
    config,
    isAgentChatActive,
    setAgentChatActive,
    isOverriddenByThirdParty: !!(initialClient && initialClient.third_party_chatbot_script),
    toggleChat,
    toggleMinimized,
    sendMessage,
  };

  return (
    <ChatbotContext.Provider value={value}>
      {children}
    </ChatbotContext.Provider>
  );
};

export default ChatbotContext;
