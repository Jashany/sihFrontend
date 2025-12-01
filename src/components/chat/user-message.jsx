import React, { useState, useEffect } from "react";
import { User } from "lucide-react";
import { translateToLanguage } from "../../services/LanguageEnglish";

export function UserMessage({ content, user }) {
  const [translatedContent, setTranslatedContent] = useState(content);
  const [loading, setLoading] = useState(false);
  const targetLang = localStorage.getItem("targetLanguage") || "hi";

  useEffect(() => {
    const translateContent = async () => {
      setLoading(true);
      try {
        const translatedText = await translateToLanguage(content, targetLang);
        setTranslatedContent(translatedText);
      } catch (error) {
        console.error("Error translating content: ", error);
        setTranslatedContent(content);
      }
      setLoading(false);
    };

    if (content) {
      translateContent();
    }
  }, [content, targetLang]);

  return (
    <div className="flex gap-3 sm:gap-4 justify-end">
      {/* Message Content */}
      <div className="flex-1 min-w-0 max-w-2xl">
        <div className="flex items-center gap-2 mb-2 justify-end">
          <h4 className="font-semibold dark:text-white text-DarkBlue text-sm sm:text-base">
            You
          </h4>
        </div>

        <div className="bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-2xl rounded-tr-md p-4 sm:p-5 border border-PrimaryBlue/20">
          <p className="dark:text-gray-200 text-gray-700 whitespace-pre-wrap text-sm sm:text-base leading-relaxed">
            {loading ? "Translating..." : translatedContent}
          </p>
        </div>
      </div>

      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-PrimaryBlue to-blue-600 flex items-center justify-center">
          <User size={20} className="text-white" />
        </div>
      </div>
    </div>
  );
}