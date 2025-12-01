import { useState } from "react";
import { Send, Loader2 } from "lucide-react";

export function ChatInput({ onSend }) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (message.trim() && !isSending) {
      const messageToSend = message;
      setMessage("");
      setIsSending(true);
      try {
        await onSend(messageToSend);
      } finally {
        setIsSending(false);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 sm:p-4">
      <div className="relative flex items-center gap-2 sm:gap-3 dark:bg-PrimaryGrayDark bg-TertiaryWhite rounded-2xl p-2 border-2 dark:border-PrimaryGrayLight/30 border-SecondaryWhite focus-within:border-PrimaryBlue dark:focus-within:border-PrimaryBlue transition-colors">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask your legal question..."
          disabled={isSending}
          className="flex-1 bg-transparent dark:text-white text-DarkBlue placeholder:dark:text-gray-500 placeholder:text-gray-400 px-3 py-3 text-sm sm:text-base focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!message.trim() || isSending}
          className="p-3 bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex-shrink-0"
        >
          {isSending ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Send size={20} />
          )}
        </button>
      </div>
      <p className="text-xs dark:text-gray-500 text-gray-400 text-center mt-2">
        LawVista AI can make mistakes. Verify important legal information.
      </p>
    </form>
  );
}
