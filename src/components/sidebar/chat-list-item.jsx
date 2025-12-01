import { useState, useEffect } from "react";
import { MessageSquare, Trash2 } from "lucide-react";
import { translateToLanguage } from "../../services/LanguageEnglish";

export function ChatListItem({ title, subtitle, isActive, onClick, onDelete }) {
  const [translatedTitle, setTranslatedTitle] = useState(title);
  const [translatedSubtitle, setTranslatedSubtitle] = useState(subtitle);
  const [loading, setLoading] = useState(false);

  const targetLang = localStorage.getItem("targetLanguage") || "hi";

  useEffect(() => {
    const translateContent = async () => {
      setLoading(true);
      try {
        const translatedTitleText = await translateToLanguage(title, targetLang);
        const translatedSubtitleText = await translateToLanguage(subtitle, targetLang);
        setTranslatedTitle(translatedTitleText);
        setTranslatedSubtitle(translatedSubtitleText);
      } catch (error) {
        console.error("Error translating content:", error);
        setTranslatedTitle(title);
        setTranslatedSubtitle(subtitle);
      } finally {
        setLoading(false);
      }
    };

    if (title || subtitle) {
      translateContent();
    }
  }, [title, subtitle, targetLang]);

  return (
    <button
      onClick={onClick}
      className={`group relative w-full text-left p-3 sm:p-4 transition-all duration-200 rounded-xl flex items-start gap-3 ${
        isActive
          ? "dark:bg-PrimaryBlue/20 bg-PrimaryBlue/10 border-2 border-PrimaryBlue/50"
          : "dark:bg-PrimaryGrayLight/30 bg-PrimaryWhite border-2 border-transparent hover:dark:bg-PrimaryGrayLight/50 hover:bg-SecondaryWhite"
      }`}
    >
      {/* Icon */}
      <div className={`p-2 rounded-lg flex-shrink-0 ${
        isActive 
          ? "bg-PrimaryBlue/20 dark:bg-PrimaryBlue/30" 
          : "bg-gray-100 dark:bg-PrimaryGrayLight/50 group-hover:bg-PrimaryBlue/10 dark:group-hover:bg-PrimaryBlue/20"
      }`}>
        <MessageSquare 
          size={16} 
          className={isActive ? "text-PrimaryBlue" : "text-gray-500 dark:text-gray-400 group-hover:text-PrimaryBlue"} 
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className={`font-medium text-sm leading-tight truncate ${
          isActive 
            ? "dark:text-PrimaryBlue text-PrimaryBlue" 
            : "dark:text-white text-DarkBlue"
        }`}>
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 border-2 border-PrimaryBlue/30 border-t-PrimaryBlue rounded-full animate-spin" />
              Translating...
            </span>
          ) : (
            translatedTitle
          )}
        </h3>
        <p className={`text-xs mt-1 truncate ${
          isActive 
            ? "dark:text-gray-300 text-gray-600" 
            : "dark:text-gray-500 text-gray-400"
        }`}>
          {loading ? "..." : translatedSubtitle}
        </p>
      </div>

      {/* Delete Button */}
     
    </button>
  );
}
