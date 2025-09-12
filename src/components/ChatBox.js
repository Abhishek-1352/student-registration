import React, { useState } from "react";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  const handleSend = async () => {
    if (!newMessage.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { sender: "user", text: newMessage }]);
    const messageToSend = newMessage;
    setNewMessage("");

    // Send to AI
    const res = await fetch("http://127.0.0.1:5000/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: messageToSend }),
    });
    const data = await res.json();

    // Add AI reply
    setMessages(prev => [...prev, { sender: "ai", text: data.reply }]);
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={m.sender === "user" ? "user-msg" : "ai-msg"}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="input-area">
        <input
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}
