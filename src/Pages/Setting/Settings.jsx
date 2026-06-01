import React, { useState } from "react";
import {
  FiSearch,
  FiKey,
  FiShield,
  FiMessageSquare,
  FiBell,
  FiHelpCircle,
  FiLogOut,
  FiSettings,
} from "react-icons/fi";
import { FaRegKeyboard } from "react-icons/fa";


const Settings = () => {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  // Settings Data
  const settingsData = [
    {
      id: "account",
      title: "Account",
      description: "Security notifications, account info",
      icon: <FiKey />,
    },
    {
      id: "privacy",
      title: "Privacy",
      description: "Blocked contacts, disappearing messages",
      icon: <FiShield />,
    },
    {
      id: "chats",
      title: "Chats",
      description: "Theme, wallpaper, chat history",
      icon: <FiMessageSquare />,
    },
    {
      id: "notifications",
      title: "Notifications",
      description: "Message, group & call tones",
      icon: <FiBell />,
    },
    {
      id: "shortcuts",
      title: "Keyboard shortcuts",
      description: "Quick actions",
      icon: <FaRegKeyboard />,
    },
    {
      id: "help",
      title: "Help and feedback",
      description: "Help centre, contact us, privacy policy",
      icon: <FiHelpCircle />,
    },
  ];

  // Search Filter
  const filteredSettings = settingsData.filter(
    (item) =>
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
  );

  // Active Selected Item
  const activeSettingItem = settingsData.find(
    (item) => item.id === selectedId
  );

  return (
    <div className="flex h-screen w-full bg-[#111b21] text-[#e9edef] overflow-hidden">
      
      {/* LEFT SIDEBAR */}
      <div className="w-full md:w-100 flex flex-col bg-[#111b21] border-r border-[#222e35]">

        {/* Header */}
        <div className="p-4 pb-2 space-y-4">
          <h1 className="text-2xl font-bold">Settings</h1>

          {/* Search Box */}
          <div className="relative">
            <FiSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8696a0]"
              size={16}
            />

            <input
              type="text"
              placeholder="Search settings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#202c33] text-sm text-[#d1d7db] rounded-xl py-3 pl-12 pr-4 outline-none placeholder-[#8696a0]"
            />
          </div>
        </div>

        {/* Profile */}
        <div className="flex items-center gap-4 px-4 py-3 hover:bg-[#202c33] cursor-pointer transition">
          <img
            src="https://via.placeholder.com/150"
            alt="Profile"
            className="h-12 w-12 rounded-full object-cover"
          />

          <div className="flex-1">
            <h2 className="font-medium text-base">Su Jal</h2>
          </div>
        </div>

        <hr className="border-[#222e35] my-2 mx-4" />

        {/* Settings List */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1">
          {filteredSettings.length > 0 ? (
            filteredSettings.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`flex items-center gap-4 px-4 py-4 rounded-xl cursor-pointer transition-all duration-200
                  
                  ${
                    selectedId === item.id
                      ? "bg-[#2a3942]"
                      : "hover:bg-[#202c33]"
                  }
                `}
              >
                {/* Icon */}
                <div
                  className={`text-2xl ${
                    selectedId === item.id
                      ? "text-[#00a884]"
                      : "text-[#8696a0]"
                  }`}
                >
                  {item.icon}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-base text-[#e9edef] truncate">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#8696a0] truncate mt-1">
                    {item.description}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 text-sm text-[#8696a0]">
              No results found for "{search}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-2 border-t border-[#222e35]">
          <button
            onClick={() => alert("Logging out...")}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-xl text-[#ea0038] hover:bg-[#202c33] transition"
          >
            <FiLogOut className="text-2xl" />

            <span className="text-base font-medium">Log out</span>
          </button>
        </div>
      </div>

      {/* RIGHT SIDE PANEL */}
      <div className="hidden md:flex flex-1 bg-[#222e35] items-center justify-center p-8">
        
        {activeSettingItem ? (
          <div className="max-w-xl w-full text-center space-y-6">
            
            {/* Icon */}
            <div className="w-24 h-24 rounded-full bg-[#111b21] flex items-center justify-center text-[#00a884] text-5xl mx-auto">
              {activeSettingItem.icon}
            </div>

            {/* Title */}
            <div>
              <h2 className="text-3xl font-bold">
                {activeSettingItem.title}
              </h2>

              <p className="text-[#8696a0] mt-2">
                {activeSettingItem.description}
              </p>
            </div>

            {/* Content Box */}
            <div className="bg-[#111b21] p-6 rounded-2xl border border-[#2a3942] text-left">
              <p className="text-sm text-[#d1d7db]">
                Configuration panel for{" "}
                <span className="text-[#00a884] font-semibold">
                  {activeSettingItem.title}
                </span>{" "}
                goes here.
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center max-w-md">
            
            {/* Big Icon */}
            <div className="flex justify-center mb-5">
              <FiSettings className="text-[#667781] text-7xl" />
            </div>

            {/* Text */}
            <h2 className="text-3xl font-light">Settings</h2>

            <p className="text-sm text-[#8696a0] mt-3 leading-relaxed">
              Select a setting option from the left panel to view or modify
              your application settings.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;