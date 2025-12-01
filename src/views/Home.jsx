import { useEffect, useState } from "react";
import { Sidebar } from "../components/sidebar/sidebar";
import { ChatArea } from "../components/chat/chat-area";
import { useParams, useNavigate } from "react-router-dom";
import AuthAxios from "../utils/Authaxios";
import toast from "react-hot-toast";
import Loader from "../components/loader";
import { v4 as uuidv4 } from "uuid";
import { MessageSquare, Plus } from "lucide-react";


export default function Home() {
  const [chats, setChats] = useState(null);
  const [filteredChats, setFilteredChats] = useState(null);
  const [activeChat, setActiveChat] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSend = async (message) => {
    const userMessage = { user: message, ai: null, timestamp: new Date().toISOString() };
    const aiPlaceholder = {
      user: null,
      ai: { text: "", sources: [] },
      isStreaming: true,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...(prev || []), userMessage, aiPlaceholder]);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/chat/update-chat/${id}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ userMessage: message }),
      });

      if (!response.ok || !response.body) {
        const errorData = await response.json();
        const errorMessage = errorData.message || 'Failed to get response from server';
        throw new Error(`Error: ${response.status} ${errorMessage}`);
      }
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('event: sources')) {
            const data = JSON.parse(line.split('data: ')[1]);
            setMessages((prev) =>
              prev.map((msg, index) =>
                index === prev.length - 1 ? { ...msg, ai: { ...msg.ai, sources: data } } : msg
              )
            );
          } else if (line.startsWith('event: chunk')) {
            const chunk = JSON.parse(line.split('data: ')[1]);
            setMessages((prev) =>
              prev.map((msg, index) =>
                index === prev.length - 1 ? { ...msg, ai: { ...msg.ai, text: msg.ai.text + chunk } } : msg
              )
            );
          }
        }
      }
    } catch (err) {
      console.error("Error during fetch:", err);
      toast.error(err.message || "An error occurred while getting the response.");
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === prev.length - 1 ? { ...msg, ai: { text: err.message || "An error occurred.", sources: [] }, isStreaming: false } : msg
        )
      );
    } finally {
      setMessages((prev) =>
        prev.map((msg, index) =>
          index === prev.length - 1 ? { ...msg, isStreaming: false } : msg
        )
      );
    }
  };

  const fetchActiveChat = async (chatId) => {
    if (!chatId) return;
    setLoading(true);
    setActiveChat(null);
    setMessages(null);
    try {
      const res = await AuthAxios.get(`/chat/${chatId}`);
      const data = res.data;
      if (data.success) {
        setActiveChat(data.data || null);
        setMessages(data.data.chatHistory || []);
      } else {
        toast.error("Failed to fetch chat details");
        navigate("/chat");
      }
    } catch (err) {
      toast.error("An error occurred while fetching the chat");
      navigate("/chat");
    } finally {
      setLoading(false);
    }
  };

  const createChat = async () => {
    const newChatId = uuidv4();
    navigate(`/chat/${newChatId}`);
    setIsSidebarOpen(false);
  };

  const handleSearch = (searchTerm) => {
    if (!searchTerm) {
      setFilteredChats(chats);
      return;
    }
    const lowercasedTerm = searchTerm.toLowerCase();
    const filtered = chats.filter((chat) => {
      const firstUserMessage = chat.chatHistory?.[0]?.user?.toLowerCase();
      const secondAiMessage = chat.chatHistory?.[1]?.ai?.text?.toLowerCase();
      return (
        (firstUserMessage && firstUserMessage.includes(lowercasedTerm)) ||
        (secondAiMessage && secondAiMessage.includes(lowercasedTerm))
      );
    });
    setFilteredChats(filtered);
  };

  useEffect(() => {
    if (id) {
      setActiveId(id);
      fetchActiveChat(id);
    }
  }, [id]);

  useEffect(() => {
    const initialize = async () => {
      if (!localStorage.getItem("user")) {
        navigate("/login");
        return;
      }
      
      setLoading(true);
      try {
        const res = await AuthAxios.get("/chat");
        const data = res.data;
        if (data.success) {
          const allChats = data.data;
          setChats(allChats);
          setFilteredChats(allChats);

          if (!id) {
            if (allChats && allChats.length > 0) {
              navigate(`/chat/${allChats[0].chatId}`, { replace: true });
            } else {
              createChat();
            }
          }
        } else {
          toast.error("Failed to fetch chats");
        }
      } catch (err) {
        toast.error("An error occurred while fetching chats");
      } finally {
        setLoading(false);
      }
    };
    
    initialize();
  }, []);

  return (
    <div className="flex h-screen w-full dark:bg-PrimaryBlack bg-PrimaryWhite relative">
      
      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 h-14 dark:bg-PrimaryGrayDark/95 bg-TertiaryWhite/95 backdrop-blur-sm border-b dark:border-PrimaryGrayLight/30 border-SecondaryWhite flex items-center justify-between px-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-xl dark:bg-PrimaryGrayLight bg-SecondaryWhite dark:text-white text-DarkBlue"
          aria-label="Toggle sidebar"
        >
          <MessageSquare size={22} />
        </button>
        <h1 className="font-bold dark:text-white text-DarkBlue">LawVista Chat</h1>
        <button
          onClick={createChat}
          className="p-2 rounded-xl bg-PrimaryBlue text-white"
          aria-label="New chat"
        >
          <Plus size={22} />
        </button>
      </div>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:relative z-50 lg:z-auto transition-transform duration-300 ease-in-out h-screen ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <Sidebar
          chats={filteredChats}
          activeChatId={activeId}
          createNewChat={createChat}
          onSearch={handleSearch}
          onChatSelect={(chatId) => {
            navigate(`/chat/${chatId}`);
            setIsSidebarOpen(false);
          }}
          onSidebarClose={() => setIsSidebarOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 dark:bg-PrimaryBlack bg-PrimaryWhite h-screen flex flex-col">
        {/* Spacer for mobile header */}
        <div className="h-14 lg:hidden flex-shrink-0" />
        
        {activeChat ? (
          <ChatArea
            messages={messages}
            onSend={handleSend}
            handleStateChange={(newState) => navigate(`/chat/${id}/source/${newState}`)}
          />
        ) : (
          !loading && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
              <div className="p-6 bg-PrimaryBlue/10 dark:bg-PrimaryBlue/20 rounded-full mb-6">
                <MessageSquare className="text-PrimaryBlue" size={48} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold dark:text-white text-DarkBlue mb-3">
                Start a Conversation
              </h2>
              <p className="dark:text-gray-400 text-gray-500 max-w-md text-sm sm:text-base mb-6">
                Ask questions about legal matters, case laws, or get help understanding legal documents.
              </p>
              <button
                onClick={createChat}
                className="px-6 py-3 bg-PrimaryBlue text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center gap-2"
              >
                <Plus size={20} />
                New Chat
              </button>
            </div>
          )
        )}

        {loading && (
          <div className="absolute inset-0 z-50 bg-black/20 dark:bg-black/40 flex justify-center items-center backdrop-blur-sm">
            <Loader />
          </div>
        )}
      </div>
    </div>
  );
}