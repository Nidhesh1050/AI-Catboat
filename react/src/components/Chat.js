import React, { useState, useEffect } from "react";
import { sendMessage, getHistory } from "../services/api";

const Chat = () => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const userId = localStorage.getItem("userId");

  // 🔥 INIT CHAT (create + load)
  useEffect(() => {
    initChat();
  }, []);

  const initChat = async () => {
    if (!userId) {
      alert("User not found ❌");
      return;
    }

    let convId = localStorage.getItem("conversationId");

    // 🔥 agar nahi hai to create karo
    if (!convId) {
      try {
        //const res = await fetch("http://localhost:3000/conversation", {
         const res = await fetch("https://ai-catboat.onrender.com/conversation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId }),
        });

        const data = await res.json();

        convId = data.data._id;

        localStorage.setItem("conversationId", convId);
      } catch (err) {
        console.error(err);
        alert("Conversation create failed ❌");
        return;
      }
    }

    // 🔥 history load
    loadHistory(convId);
  };

  // 🔥 LOAD HISTORY
  const loadHistory = async (convId) => {
    try {
      const res = await getHistory(convId);

      if (res.success) {
        const chats = res.data.flatMap((chat) => [
          { type: "user", text: chat.message },
          { type: "bot", text: chat.reply },
        ]);

        setMessages(chats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 🔥 SEND MESSAGE
  const handleSend = async () => {
    if (!message) return;

    const conversationId = localStorage.getItem("conversationId");

    if (!userId || !conversationId) {
      alert("User or Conversation missing ❌");
      return;
    }

    const newMsg = { type: "user", text: message };
    setMessages((prev) => [...prev, newMsg]);

    try {
      const res = await sendMessage({
        message,
        userId,
        conversationId,
      });

      setMessages((prev) => [
        ...prev,
        { type: "bot", text: res.reply },
      ]);

    } catch (err) {
      console.error(err);
      alert("Message send failed ❌");
    }

    setMessage("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>💬 Chat</h2>

      <div
        style={{
          height: 300,
          overflowY: "scroll",
          border: "1px solid #ccc",
          padding: 10,
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              textAlign: msg.type === "user" ? "right" : "left",
              margin: "5px 0",
            }}
          >
            <p
              style={{
                display: "inline-block",
                padding: "8px 12px",
                borderRadius: "10px",
                background:
                  msg.type === "user" ? "#DCF8C6" : "#f1f0f0",
              }}
            >
              {msg.text}
            </p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10 }}>
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
          style={{ width: "70%", padding: 8 }}
        />
        <button onClick={handleSend} style={{ padding: 8 }}>
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;