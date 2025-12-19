import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:8000";

export default function Ask() {
  const { id: topicId } = useParams();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me anything about your screenshots in this topic 📚✨"
    }
  ]);

  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const chatEndRef = useRef(null);

  // Auto scroll to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMessage = {
      role: "user",
      text: input.trim()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsThinking(true);

    try {
      // 🔥 RAG Query
      const res = await axios.post(`${API}/rag/query`, {
        topic_id: topicId,
        q: userMessage.text
      });

      const aiMessage = {
        role: "assistant",
        text: res.data.answer
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "❌ Error processing your question." }
      ]);
    }

    setIsThinking(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* HEADER */}
      <div className="p-4 bg-purple-600 text-white text-xl font-semibold shadow">
        Ask Notes 🤖 — Topic Chat
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-xl max-w-lg text-sm whitespace-pre-wrap shadow 
              ${
                msg.role === "user"
                  ? "bg-blue-500 text-white rounded-br-none"
                  : "bg-white border rounded-bl-none"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isThinking && (
          <div className="flex justify-start">
            <div className="bg-white border px-4 py-2 rounded-xl shadow text-gray-500 text-sm">
              <span className="animate-pulse">AI is thinking…</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* INPUT BAR */}
      <div className="p-3 border-t bg-white flex gap-2">
        <textarea
          className="flex-1 border rounded-lg p-2 h-14 resize-none outline-none"
          placeholder="Ask a question about your notes…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          onClick={sendMessage}
          className="px-5 bg-purple-600 text-white rounded-lg shadow hover:bg-purple-700"
        >
          Send
        </button>
      </div>
    </div>
  );
}
