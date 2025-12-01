import { ChatInput } from "./chat-input";
import { UserMessage } from "./user-message";
import chatTriangler from "../../assets/svgs/chat-triangle.svg";
import logo from "../../assets/logoSih.svg";
import { useState, useEffect, useRef } from "react";
import { translateToLanguage } from "../../services/LanguageEnglish";
import TextToSpeech from "../../utils/TextToSpeech";
import { Bot, FileText } from "lucide-react";
import ReactMarkdown from "react-markdown";

// Main Component that orchestrates the chat display
export function ChatArea({ messages, onSend, handleStateChange }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex-1 relative flex flex-col h-full overflow-hidden">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
          {messages && messages.length > 0 ? (
            messages.map((message, index) => (
              <div key={message.timestamp || index}>
                {message.user ? (
                  // Renders the user's message
                  <UserMessage content={message.user} user={message.user} />
                ) : (
                  // Renders the AI's message
                  <Message
                    content={message.ai.text}
                    sources={message.ai.sources}
                    stateChange={handleStateChange}
                    isStreaming={message.isStreaming} // Pass the streaming flag down
                  />
                )}
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center">
              <div className="p-4 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-full mb-4">
                <Bot className="text-PrimaryBlue" size={32} />
              </div>
              <h3 className="text-lg font-semibold dark:text-white text-DarkBlue mb-2">
                How can I help you today?
              </h3>
              <p className="text-sm dark:text-gray-400 text-gray-500 max-w-sm">
                Ask me anything about legal matters, case laws, or legal procedures.
              </p>
            </div>
          )}
          {/* This div acts as a scroll target for auto-scrolling to the bottom */}
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      {/* Input Area */}
      <div className="flex-shrink-0 border-t dark:border-PrimaryGrayLight/30 border-SecondaryWhite bg-gradient-to-t dark:from-PrimaryBlack from-PrimaryWhite to-transparent">
        <div className="max-w-4xl mx-auto">
          <ChatInput onSend={onSend} />
        </div>
      </div>
    </div>
  );
}

// Sub-component for rendering a single AI message
function Message({ content, sources, stateChange, isStreaming }) {
  const [translatedContent, setTranslatedContent] = useState(content);
  const [translationLoading, setTranslationLoading] = useState(false);
  const targetLang = localStorage.getItem("targetLanguage") || "hi"; // Default to Hindi

  useEffect(() => {
    const translateContent = async () => {
      if (!content || content.trim() === "") return;
      setTranslationLoading(true);
      try {
        const translatedText = await translateToLanguage(content, targetLang);
        setTranslatedContent(translatedText);
      } catch (error) {
        console.error("Error translating content:", error);
        setTranslatedContent(content); // Fallback to original content
      }
      setTranslationLoading(false);
    };

    if (isStreaming) {
      setTranslatedContent(content);
      setTranslationLoading(false);
    } else {
      translateContent();
    }
  }, [content, isStreaming, targetLang]);

  const BlinkingCursor = () => <span className="inline-block w-2 h-5 bg-PrimaryBlue animate-pulse ml-1 rounded-sm" aria-hidden="true"></span>;

  return (
    <div className="flex gap-3 sm:gap-4">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-DarkBlue dark:bg-PrimaryGrayLight p-2 flex items-center justify-center">
          <img src={logo} alt="LawVista" className="w-full h-full object-contain" />
        </div>
      </div>

      {/* Message Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 sm:gap-3 mb-2">
          <h4 className="font-semibold dark:text-white text-DarkBlue text-sm sm:text-base">
            LawVista AI
          </h4>
          {!isStreaming && content && (
            <TextToSpeech text={content} />
          )}
        </div>
        
        <div className="dark:bg-PrimaryGrayDark bg-SecondaryWhite rounded-2xl rounded-tl-md p-4 sm:p-5 border dark:border-PrimaryGrayLight/30 border-TertiaryWhite">
          {translationLoading ? (
            <p className="dark:text-gray-200 text-gray-700 text-sm sm:text-base">Translating...</p>
          ) : (
            <div className="dark:text-gray-200 text-gray-700 text-sm sm:text-base leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-headings:my-3 prose-strong:text-PrimaryBlue dark:prose-strong:text-PrimaryBlue">
              <ReactMarkdown>
                {translatedContent}
              </ReactMarkdown>
              {isStreaming && <BlinkingCursor />}
            </div>
          )}
        </div>

        {/* Sources */}
        {sources && sources.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={16} className="text-PrimaryBlue" />
              <h5 className="text-sm font-medium dark:text-gray-400 text-gray-600">
                Sources ({sources.length})
              </h5>
            </div>
            <div className="space-y-2">
              {sources.map((source, index) => {
                // Handle both old string format and new object format
                const isObject = typeof source === 'object';
                const caseTitle = isObject ? source.case_title : source;
                const sourceUrl = isObject ? source.source_url : null;
                const r2Url = isObject ? source.r2_url : null;
                const court = isObject ? source.court : null;
                const year = isObject ? source.year : null;
                const caseId = sourceUrl 
                  ? sourceUrl.split('/').pop().split('.')[0] 
                  : (r2Url ? r2Url.split('/').pop().split('.')[0] : null);
                
                return (
                  // Responsive Layout: Stacked vertically on mobile (flex-col), row on larger screens (sm:flex-row).
                  <button
                    key={index}
                    onClick={() => stateChange(caseId)}
                    className="w-full text-left dark:bg-PrimaryGrayLight/50 bg-TertiaryWhite rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:dark:bg-PrimaryGrayLight hover:bg-SecondaryWhite transition-colors border dark:border-PrimaryGrayLight/30 border-SecondaryWhite group"
                  >
                    <div className="flex-1 min-w-0">
                      <h6 className="dark:text-white text-DarkBlue font-medium text-sm truncate group-hover:text-PrimaryBlue transition-colors">
                        {caseTitle || "Case Document"}
                      </h6>
                      <p className="dark:text-gray-500 text-gray-400 text-xs mt-1">
                        {court && year ? `${court} • ${year}` : (court || year || "Legal Document")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-PrimaryBlue text-white rounded-lg text-xs font-medium whitespace-nowrap">
                      <img src={chatTriangler} alt="" width={12} height={10} className="brightness-0 invert" />
                      View
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}