import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { chatApi, conversationApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

const TypingDots = () => <div className="typing-dots"><span /><span /><span /></div>;

const ChatPage = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [showLimitBanner, setShowLimitBanner] = useState(false);
  const chatRef = useRef(null);

  const selectedCharacter = useMemo(() => {
    const raw = localStorage.getItem("selectedCharacter");
    return raw ? JSON.parse(raw) : { name: "Alina" };
  }, []);

  useEffect(() => {
    const boot = async () => {
      if (!user?._id) return;
      try {
        let conversationId = localStorage.getItem("conversationId");
        if (!conversationId) {
          const created = await conversationApi.createConversation({ userId: user._id });
          conversationId = created?.data?._id;
          if (conversationId) localStorage.setItem("conversationId", conversationId);
        }
        if (conversationId) {
          const history = await chatApi.getHistory(conversationId);
          const initial = (history?.data || []).flatMap((entry) => [
            { type: "user", text: entry.message },
            { type: "ai", text: entry.reply }
          ]);
          setMessages(initial);
        }
      } catch (error) {
        toast.error("Failed to initialize chat.");
      }
    };
    boot();
  }, [user]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, typing]);

  useEffect(() => {
    const enableMobileChatMode = () => {
      if (window.innerWidth <= 768) {
        document.body.classList.add("mobile-chat-active");
      } else {
        document.body.classList.remove("mobile-chat-active");
      }
    };

    enableMobileChatMode();
    window.addEventListener("resize", enableMobileChatMode);

    return () => {
      document.body.classList.remove("mobile-chat-active");
      window.removeEventListener("resize", enableMobileChatMode);
    };
  }, []);

  const onSend = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || !user?._id) return;

    const conversationId = localStorage.getItem("conversationId");
    if (!conversationId) return toast.error("Conversation missing.");

    setMessages((prev) => [...prev, { type: "user", text }]);
    setMessage("");
    setLoading(true);
    setTyping(true);
    try {
      const response = await chatApi.sendMessage({
        userId: user._id,
        conversationId,
        message: text
      });

      if (response?.message === "Daily limit reached" && response?.isPremium === false) {
        setShowLimitBanner(true);
        return;
      }

      setMessages((prev) => [...prev, { type: "ai", text: response?.reply || "..." }]);
    } catch (error) {
      if (error?.response?.data?.message === "Daily limit reached") {
        setShowLimitBanner(true);
        return;
      }
      toast.error(error?.response?.data?.message || "Message failed");
    } finally {
      setTyping(false);
      setLoading(false);
    }
  };

  return (
    <section className="chat-page mobile-chat-screen card glass">
      <div className="chat-head">
        <div className="avatar-gradient" />
        <div>
          <h2>{selectedCharacter?.name || "Alina"}</h2>
          <p className="muted-text">Online and ready to chat</p>
        </div>
        <button type="button" className="btn btn-primary" style={{ marginLeft: "auto" }}>
          Go Premium
        </button>
      </div>

      {showLimitBanner ? (
        <div
          style={{
            margin: "10px 14px",
            padding: "10px 12px",
            borderRadius: "10px",
            background: "#ffe4ec",
            color: "#8a1a4b",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px"
          }}
        >
          <span>You reached your daily limit 💔</span>
          <button type="button" className="btn btn-primary">
            Go Premium
          </button>
        </div>
      ) : null}

      <div className="chat-body" ref={chatRef}>
        {messages.map((msg, idx) => (
          <div key={`${msg.type}-${idx}`} className={`bubble-row ${msg.type === "user" ? "right" : "left"}`}>
            <div className={`bubble ${msg.type === "user" ? "user" : "ai"}`}>{msg.text}</div>
          </div>
        ))}
        {typing ? (
          <div className="bubble-row left">
            <div className="bubble ai">
              <TypingDots />
            </div>
          </div>
        ) : null}
      </div>

      <form className="chat-input-wrap" onSubmit={onSend}>
        <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message..." />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          Send
        </button>
      </form>
    </section>
  );
};

export default ChatPage;
