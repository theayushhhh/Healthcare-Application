import { useState, useRef, useEffect } from "react";
import { chatHrmsAi } from "../services/api";

const QUICK_PROMPTS = [
  "Who is absent or on leave today?",
  "Give monthly attendance and salary summary",
  "Show pending leave requests",
  "Approve all pending leaves",
  "Add new employee",
];

function HrmsAiChat({ onActionComplete }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hi! I am your HRMS AI Assistant. Ask me who is absent/on leave, get salary & attendance summaries, or tell me to submit/approve a leave request or mark attendance.",
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function handleSend(textToSend) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    if (!textToSend) {
      setInput("");
    }
    setLoading(true);

    try {
      const recentHistory = messages.slice(-8).map((m) => ({
        sender: m.sender,
        text: m.text,
      }));
      const result = await chatHrmsAi(trimmed, recentHistory);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: result.reply || "Done.",
          actionExecuted: result.actionExecuted,
          actionSuccess: result.actionSuccess,
        },
      ]);
      if (
        onActionComplete &&
        result.actionSuccess &&
        result.actionExecuted &&
        result.actionExecuted !== "none"
      ) {
        onActionComplete(result.actionExecuted);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: err.message || "Failed to contact HRMS AI Assistant.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen(!open)}
        title="HRMS AI Assistant"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
          <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
        </svg>
        <span>AI Assistant</span>
      </button>

      {open && (
        <div className="ai-chat-panel">
          <div className="ai-chat-header">
            <div className="ai-chat-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
              </svg>
              <div>
                <strong>HRMS AI Assistant</strong>
                <span>Powered by Gemini</span>
              </div>
            </div>
            <button
              type="button"
              className="ai-chat-close"
              onClick={() => setOpen(false)}
              title="Close"
            >
              ×
            </button>
          </div>

          <div className="ai-quick-chips">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip-btn"
                disabled={loading}
                onClick={() => handleSend(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="ai-msg-list">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`ai-msg-row ${msg.sender === "user" ? "ai-msg-user" : "ai-msg-bot"}`}
              >
                <div
                  className={`ai-msg-bubble ${msg.isError ? "ai-msg-error" : ""}`}
                >
                  {msg.text}
                  {msg.actionExecuted && msg.actionExecuted !== "none" && (
                    <div
                      className={`ai-action-tag ${
                        msg.actionSuccess ? "ai-action-ok" : "ai-action-warn"
                      }`}
                    >
                      {msg.actionSuccess ? "Action Applied: " : "Action Note: "}
                      {msg.actionExecuted.replace("_", " ")}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="ai-msg-row ai-msg-bot">
                <div className="ai-msg-bubble">Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="ai-chat-input-row">
            <input
              type="text"
              placeholder="Ask about leave, salary, or type a command..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default HrmsAiChat;
