// src/pages/ChatPage.js
import React from "react";
import ChatBox from "../components/ChatBox";

export default function ChatPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      {/* Pass any chatId, for example a global room or user-specific chat */}
      <ChatBox chatId="campushub-general" />
    </div>
  );
}