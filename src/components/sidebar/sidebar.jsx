import { useState } from "react";
import { X, MessageSquare, Plus } from "lucide-react";
import { SearchBar } from "./search-bar";
import { ChatListItem } from "./chat-list-item";

export function Sidebar({
  chats,
  activeChatId,
  onChatSelect,
  onSearch,
  createNewChat,
  onChatDelete,
  onSidebarClose,
}) {
  return (
    <div className="w-[320px] sm:w-[350px] lg:w-[380px] h-screen dark:bg-PrimaryGrayDark bg-TertiaryWhite flex flex-col border-r dark:border-PrimaryGrayLight/30 border-SecondaryWhite">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b dark:border-PrimaryGrayLight/30 border-SecondaryWhite">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-xl">
              <MessageSquare className="text-PrimaryBlue" size={22} />
            </div>
            <h1 className="dark:text-white text-DarkBlue font-bold text-lg">
              Chats
            </h1>
          </div>
          {/* Close button for mobile */}
          <button
            onClick={onSidebarClose}
            className="lg:hidden p-2 rounded-xl dark:bg-PrimaryGrayLight bg-SecondaryWhite dark:text-white text-DarkBlue"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Search & New Chat */}
      <div className="p-4 sm:p-5 space-y-3">
        <button
          onClick={createNewChat}
          className="w-full bg-PrimaryBlue text-white px-5 py-3 rounded-xl flex justify-center items-center gap-3 hover:bg-blue-600 active:scale-[0.98] transition-all duration-200 font-medium shadow-lg shadow-PrimaryBlue/20"
        >
          <Plus size={20} />
          New Chat
        </button>
        <SearchBar onSearch={onSearch} />
      </div>

      {/* Chat Count */}
      <div className="px-4 sm:px-5 pb-2">
        <span className="text-xs dark:text-gray-500 text-gray-400 uppercase tracking-wider font-medium">
          {chats?.length || 0} Conversation{chats?.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Chats List */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 pb-4">
        {chats && chats.length > 0 ? (
          <div className="space-y-2">
            {chats.map((chat) => {
              const firstMessage = chat.chatHistory?.[0]?.user || "New Chat...";
              const secondMessage = chat.chatHistory?.[1]?.ai?.text || "Start a conversation";

              return (
                <ChatListItem
                  key={chat.chatId}
                  title={firstMessage}
                  subtitle={secondMessage}
                  isActive={chat.chatId === activeChatId}
                  onClick={() => onChatSelect(chat.chatId)}
                  onDelete={() => onChatDelete?.(chat.chatId)}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className="p-4 bg-gray-100 dark:bg-PrimaryGrayLight/30 rounded-full mb-3">
              <MessageSquare className="text-gray-400 dark:text-gray-500" size={32} />
            </div>
            <p className="dark:text-gray-500 text-gray-400 text-sm">
              No chats yet
            </p>
            <p className="dark:text-gray-600 text-gray-300 text-xs mt-1">
              Start a new conversation
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sidebar;