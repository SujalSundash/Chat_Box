import React, { useState, useRef, useEffect } from "react";
import {
  FiEdit3,
  FiSearch,
  FiSettings,
  FiSend,
  FiVideo,
  FiPhone,
  FiMenu,
  FiX,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { CiLogout } from "react-icons/ci";

const INITIAL_CHATS = [
  {
    id: 1,
    name: "AI Assistant",
    emoji: "🤖",
    preview: "Hello! How can I help you?",
    time: "10:30 AM",
    unread: 0,
    messages: [
      {
        id: 1,
        from: "them",
        text: "Hello! How can I help you?",
        time: "10:30 AM",
      },
    ],
  },

  {
    id: 2,
    name: "Code Helper",
    emoji: "💻",
    preview: "Your React project is ready!",
    time: "09:15 AM",
    unread: 2,
    messages: [
      {
        id: 1,
        from: "them",
        text: "Your React project is ready!",
        time: "09:15 AM",
      },
    ],
  },

  {
    id: 3,
    name: "Design AI",
    emoji: "🎨",
    preview: "Modern UI generated successfully.",
    time: "Yesterday",
    unread: 0,
    messages: [
      {
        id: 1,
        from: "them",
        text: "Modern UI generated successfully.",
        time: "Yesterday",
      },
    ],
  },
];

export default function AIChatApp() {
  const [activeChatId, setActiveChatId] = useState(1);
  const [search, setSearch] = useState("");
  const [chatData, setChatData] = useState(INITIAL_CHATS);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChat = chatData.find((c) => c.id === activeChatId);

  const filtered = chatData.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.preview.toLowerCase().includes(search.toLowerCase()),
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [activeChat?.messages, typing]);

  const openChat = (id) => {
    setActiveChatId(id);

    setChatData((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)),
    );

    setIsSidebarOpen(false);
  };

  const handleInput = (e) => {
    setInput(e.target.value);

    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const sendMessage = () => {
    const text = input.trim();

    if (!text || !activeChatId) return;

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMsg = {
      id: Date.now(),
      from: "me",
      text,
      time: now,
    };

    setChatData((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? {
              ...c,
              messages: [...c.messages, newMsg],
              preview: text,
              time: now,
            }
          : c,
      ),
    );

    setInput("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setTyping(true);

    setTimeout(() => {
      setTyping(false);

      const reply = {
        id: Date.now() + 1,
        from: "them",
        text: "Message received successfully 🚀",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setChatData((prev) =>
        prev.map((c) =>
          c.id === activeChatId
            ? {
                ...c,
                messages: [...c.messages, reply],
                preview: reply.text,
                time: reply.time,
              }
            : c,
        ),
      );
    }, 1200);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f0e0d] text-[#f5f5f5]">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:relative z-50 md:z-auto
          inset-y-0 left-0
          w-75 sm:w-[320px]
          bg-[#171717]
          border-r border-[#2d2d2d]
          flex flex-col
          transition-transform duration-300
          ${
            isSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#2d2d2d]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center font-bold text-black">
                AI
              </div>

              <div>
                <h2 className="font-bold text-lg">Aether AI</h2>
                <p className="text-xs text-gray-400">Smart Chat Assistant</p>
              </div>
            </div>

            <button
              className="md:hidden text-gray-400"
              onClick={() => setIsSidebarOpen(false)}
            >
              <FiX size={22} />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <FiSearch
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              size={16}
            />

            <input
              type="text"
              placeholder="Search chats..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#232323] border border-[#333] rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.map((chat) => (
            <div
              key={chat.id}
              onClick={() => openChat(chat.id)}
              className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all mb-2 ${
                activeChatId === chat.id ? "bg-[#2a2a2a]" : "hover:bg-[#202020]"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-[#232323] flex items-center justify-center text-xl">
                {chat.emoji}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                  <h3 className="font-semibold truncate text-sm">
                    {chat.name}
                  </h3>

                  <span className="text-[10px] text-gray-500">{chat.time}</span>
                </div>

                <p className="text-xs text-gray-400 truncate">{chat.preview}</p>
              </div>

              {chat.unread > 0 && (
                <div className="min-w-5 h-5 px-1 rounded-full bg-orange-500 text-black text-xs flex items-center justify-center">
                  {chat.unread}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#2d2d2d] flex items-center justify-between">
          {/* User Info */}
          <div className="flex items-center gap-3">
            <img
              src="https://ui-avatars.com/api/?name=User&background=232323&color=ffffff"
              alt="User"
              className="w-10 h-10 rounded-xl"
            />

            <div>
              <h4 className="text-sm font-semibold text-white">User</h4>

              <p className="text-xs text-gray-400">Premium Account</p>
            </div>
          </div>

          {/* Icons */}
          <div className="flex gap-3">
            {/* Logout */}
            <CiLogout
              className="text-gray-400 cursor-pointer hover:text-red-500 transition-all"
              size={24}
              onClick={() => alert("Logout clicked")}
            />

            {/* Settings Navigation */}
            <FiSettings
              className="text-gray-400 cursor-pointer hover:text-white transition-all"
              size={20}
              onClick={() => navigate("/settings")}
            />
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-16 border-b border-[#2d2d2d] bg-[#171717] flex items-center justify-between px-7">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-gray-400"
              onClick={() => setIsSidebarOpen(true)}
            >
              <FiMenu size={24} />
            </button>

            {activeChat && (
              <>
                <div className="w-11 h-11 rounded-xl bg-[#232323] flex items-center justify-center text-xl">
                  {activeChat.emoji}
                </div>

                <div>
                  <h2 className="font-bold text-sm sm:text-base">
                    {activeChat.name}
                  </h2>

                  <p className="text-xs text-green-400">Online</p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button className="text-gray-400 hover:text-white">
              <FiPhone size={18} onClick={() => navigate("/callingpage")} />
            </button>

            <button className="text-gray-400 hover:text-white">
              <FiVideo size={18} />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-4 bg-[#0f0e0d]">
          {!activeChat ? (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a conversation
            </div>
          ) : (
            activeChat.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.from === "me" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`
                    max-w-[85%] sm:max-w-[70%]
                    px-4 py-3 rounded-2xl text-sm
                    ${
                      msg.from === "me"
                        ? "bg-orange-500 text-black"
                        : "bg-[#1d1d1d] border border-[#2d2d2d]"
                    }
                  `}
                >
                  <p>{msg.text}</p>

                  <span
                    className={`block text-[10px] mt-1 ${
                      msg.from === "me" ? "text-black/70" : "text-gray-500"
                    }`}
                  >
                    {msg.time}
                  </span>
                </div>
              </div>
            ))
          )}

          {typing && (
            <div className="text-sm text-gray-500 animate-pulse">Typing...</div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {activeChat && (
          <footer className="border-t border-[#2d2d2d] bg-[#171717] p-3 md:p-4">
            <div className="flex items-end gap-3">
              <div className="flex-1 bg-[#232323] border border-[#333] rounded-2xl px-4 py-3">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={handleInput}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message..."
                  className="w-full bg-transparent outline-none resize-none text-sm max-h-40"
                />
              </div>

              <button
                onClick={sendMessage}
                className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center hover:scale-105 transition-transform"
              >
                <FiSend size={18} className="text-black" />
              </button>
            </div>
          </footer>
        )}
      </main>
    </div>
  );
}
