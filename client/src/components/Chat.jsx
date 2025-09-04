import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, RotateCcw, Copy, Check, Moon, Sun, Zap, Settings, MessageSquare } from "lucide-react";
import { CHAT_URL } from "../api/ApiConst";
import axios from "axios";





function Chat() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "gemini",
      text: "👋 Hello! I'm your AI assistant. How can I help you today?",
      timestamp: new Date()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [typingAnimation, setTypingAnimation] = useState("");
  const chatEndRef = useRef(null);

  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Simulate typing effect
  const simulateTyping = () => {
    const dots = ["", ".", "..", "..."];
    let index = 0;
    const interval = setInterval(() => {
      setTypingAnimation(dots[index]);
      index = (index + 1) % dots.length;
    }, 500);
    return interval;
  };

  const askGemini = async () => {
    if (!prompt.trim()) return;

    // Add user message
    const userMessage = {
      sender: "user",
      text: prompt,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setLoading(true);

    const typingInterval = simulateTyping();

    try {
      // Prepare the history in the required format
      const history = messages.map((msg) => ({
        role: msg.sender === "user" ? "user" : "model",
        text: msg.text,
      }));

      const response = await axios.post(CHAT_URL, {
        prompt,
        history,
      });

      const botMessage = {
        sender: "gemini",
        text: response.data.reply,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error asking Gemini:", error);
      setMessages((prev) => [
        ...prev,
        {
          sender: "gemini",
          text: "⚠️ I'm having trouble connecting right now. Please try again in a moment.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      clearInterval(typingInterval);
      setTypingAnimation("");
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askGemini();
    }
  };

  const clearChat = () => {
    setMessages([{
      sender: "gemini",
      text: "👋 Hello! I'm your AI assistant. How can I help you today?",
      timestamp: new Date()
    }]);
  };

  const copyMessage = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const themeClasses = darkMode
    ? "bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white"
    : "bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 text-gray-900";

  const chatBgClasses = darkMode
    ? "bg-gray-800/90 border-gray-700/50"
    : "bg-white/90 border-white/50";

  const inputBgClasses = darkMode
    ? "bg-gray-700/50 border-gray-600 text-white placeholder-gray-400"
    : "bg-white/80 border-gray-200 text-gray-900 placeholder-gray-500";

  return (
    <div className={`min-h-screen p-4 transition-all duration-500 ${themeClasses}`}>
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-4 -left-4 w-72 h-72 ${darkMode ? 'bg-purple-500' : 'bg-blue-400'} rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse`}></div>
        <div className={`absolute top-1/3 -right-4 w-72 h-72 ${darkMode ? 'bg-pink-500' : 'bg-purple-400'} rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000`}></div>
        <div className={`absolute -bottom-8 left-1/3 w-72 h-72 ${darkMode ? 'bg-blue-500' : 'bg-pink-400'} rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-2000`}></div>
      </div>

      <div className="relative flex flex-col items-center w-[100%] justify-center min-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between w-full max-w-4xl mb-6">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className={`w-12 h-12 rounded-xl ${darkMode ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-purple-600'} flex items-center justify-center shadow-lg`}>
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-ping"></div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full"></div>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Gemini Agent
              </h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Powered by advanced AI • Always learning
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={clearChat}
              className={`p-3 rounded-xl transition-all duration-200 hover:scale-105 ${darkMode
                  ? 'bg-gray-800/50 hover:bg-gray-700/50 text-gray-300'
                  : 'bg-white/50 hover:bg-white/80 text-gray-600'
                } backdrop-blur-sm border border-opacity-20 shadow-lg`}
              title="Clear chat"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-3 rounded-xl transition-all duration-200 hover:scale-105 ${darkMode
                  ? 'bg-gray-800/50 hover:bg-gray-700/50 text-yellow-400'
                  : 'bg-white/50 hover:bg-white/80 text-gray-600'
                } backdrop-blur-sm border border-opacity-20 shadow-lg`}
              title="Toggle theme"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Chat Container */}
        <div className={`w-full max-w-4xl rounded-3xl shadow-2xl backdrop-blur-lg border ${chatBgClasses} flex flex-col h-[75vh] overflow-hidden`}>
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex items-start space-x-3 animate-in slide-in-from-bottom-2 duration-500 ${msg.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                  }`}
              >
                {/* Avatar */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${msg.sender === "user"
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg"
                    : `bg-gradient-to-r ${darkMode ? 'from-purple-600 to-pink-600' : 'from-green-500 to-blue-600'} shadow-lg`
                  }`}>
                  {msg.sender === "user" ? (
                    <User className="w-5 h-5 text-white" />
                  ) : (
                    <Bot className="w-5 h-5 text-white" />
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`group relative max-w-2xl ${msg.sender === "user" ? "ml-12" : "mr-12"}`}>
                  <div
                    className={`px-6 py-4 rounded-2xl shadow-lg backdrop-blur-sm border border-opacity-20 transition-all duration-200 hover:shadow-xl ${msg.sender === "user"
                        ? `${msg.sender === "user" ? "rounded-br-sm" : ""} bg-gradient-to-r from-blue-500 to-purple-600 text-white`
                        : `${msg.sender === "gemini" ? "rounded-bl-sm" : ""} ${darkMode
                          ? 'bg-gray-700/60 text-gray-100 border-gray-600'
                          : 'bg-white/80 text-gray-800 border-gray-200'
                        }`
                      }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                    {/* Timestamp and Actions */}
                    <div className={`flex items-center justify-between mt-3 pt-2 border-t ${msg.sender === "user"
                        ? "border-white/20"
                        : darkMode ? "border-gray-600/30" : "border-gray-200/50"
                      }`}>
                      <span className={`text-xs ${msg.sender === "user"
                          ? "text-white/70"
                          : darkMode ? "text-gray-400" : "text-gray-500"
                        }`}>
                        {formatTime(msg.timestamp)}
                      </span>

                      <button
                        onClick={() => copyMessage(msg.text, index)}
                        className={`opacity-0 group-hover:opacity-100 transition-all duration-200 p-1 rounded ${msg.sender === "user"
                            ? "hover:bg-white/20 text-white/70 hover:text-white"
                            : darkMode
                              ? "hover:bg-gray-600/50 text-gray-400 hover:text-gray-200"
                              : "hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                          }`}
                        title="Copy message"
                      >
                        {copiedIndex === index ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {loading && (
              <div className="flex items-start space-x-3 animate-in slide-in-from-bottom-2 duration-500">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r ${darkMode ? 'from-purple-600 to-pink-600' : 'from-green-500 to-blue-600'
                  } shadow-lg`}>
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className={`px-6 py-4 rounded-2xl rounded-bl-sm shadow-lg backdrop-blur-sm border border-opacity-20 ${darkMode
                    ? 'bg-gray-700/60 text-gray-300 border-gray-600'
                    : 'bg-white/80 text-gray-600 border-gray-200'
                  }`}>
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce delay-200"></div>
                    </div>
                    <span className="text-sm">AI is thinking{typingAnimation}</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <div className={`border-t ${darkMode ? 'border-gray-700/50' : 'border-gray-200/50'} p-4`}>
            <div className="flex items-end space-x-3">
              <div className="flex-1 relative">
                <textarea
                  rows="1"
                  className={`w-full resize-none rounded-2xl px-6 py-4 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:scale-[1.02] ${inputBgClasses} backdrop-blur-sm border shadow-lg`}
                  placeholder="Type your message... (Press Enter to send)"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={handleKeyPress}
                  style={{
                    minHeight: '56px',
                    maxHeight: '120px',
                    height: 'auto'
                  }}
                  onInput={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                  }}
                />

                {/* Character counter */}
                <div className={`absolute bottom-2 right-4 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                  {prompt.length}/1000
                </div>
              </div>

              <button
                onClick={askGemini}
                disabled={loading || !prompt.trim()}
                className={`p-4 rounded-2xl transition-all duration-200 shadow-lg backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed group ${loading || !prompt.trim()
                    ? darkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-300 text-gray-500'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white hover:scale-105 hover:shadow-xl'
                  }`}
                title="Send message"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <Send className="w-5 h-5 group-hover:translate-x-0.5 transition-transform duration-200" />
                )}
              </button>
            </div>

            <div className={`flex items-center justify-between mt-3 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'
              }`}>
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-1">
                  <Zap className="w-3 h-3" />
                  <span>Powered by AI</span>
                </span>
                <span className="flex items-center space-x-1">
                  <MessageSquare className="w-3 h-3" />
                  <span>{messages.length} messages</span>
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Online</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`mt-4 text-center text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          <p>Experience the future of AI conversation • Secure • Private • Intelligent</p>
        </div>
      </div>
    </div>
  );
}

export default Chat;