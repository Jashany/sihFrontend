import { useState, useEffect } from "react";
import { FileText, Trash2 } from "lucide-react";
import { translateToLanguage } from "../../services/LanguageEnglish";

const DocumentListItem = ({ title, onClick, isActive, onDelete }) => {
  const [translatedTitle, setTranslatedTitle] = useState(title);
  const [loading, setLoading] = useState(false);

  const targetLang = localStorage.getItem("targetLanguage") || "hi";

  useEffect(() => {
    const translateContent = async () => {
      setLoading(true);
      try {
        const translatedTitleText = await translateToLanguage(title, targetLang);
        setTranslatedTitle(translatedTitleText);
      } catch (error) {
        console.error("Error translating content:", error);
        setTranslatedTitle(title);
      }
      setLoading(false);
    };

    if (title) {
      translateContent();
    }
  }, [title, targetLang]);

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
        <FileText 
          size={16} 
          className={isActive ? "text-PrimaryBlue" : "text-gray-500 dark:text-gray-400 group-hover:text-PrimaryBlue"} 
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className={`font-medium text-sm leading-tight line-clamp-2 ${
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
      </div>

      {/* Delete Button */}
      {isActive && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors flex-shrink-0"
          title="Delete document"
        >
          <Trash2 size={14} />
        </button>
      )}
    </button>
  );
};

export default DocumentListItem;
