import { useState } from "react";
import ChatContainer from "./components/ChatContainer";
import MessageBubble from "./components/MessageBubble";
import ChatInput from "./components/ChatInput";
import TypingAnimation from "./components/TypingAnimation";
import Papers from "./Papers";
import Notes from "./books/Notes";
import "./index.css";
import { FileText, MessageSquare, Book } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function App() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('chat'); // 'chat', 'papers', or 'notes'

  const sendMessage = async (input, selectedSubject, selectedMarks) => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60s timeout

    try {
      const response = await fetch("http://localhost:8001/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: input,
          context: selectedSubject,
          marks: selectedMarks || undefined
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      setLoading(false); // Stop thinking animation

      // Set up the initial bot message
      setMessages((prev) => [...prev, { role: "assistant", content: "", files: [] }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = {...newMessages[newMessages.length - 1]};
            
            if (lastMessage.role === "assistant") {
                lastMessage.content += chunk;
                newMessages[newMessages.length - 1] = lastMessage;
            }
            return newMessages;
          });
        }
      }
    } catch (err) {
      clearTimeout(timeoutId);
      setLoading(false);
      console.error("Fetch error:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Server is unreachable or timed out. Please check your backend connection." },
      ]);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 z-30 flex items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-2" onClick={() => setView('chat')}>
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <span className="font-semibold text-lg tracking-tight cursor-pointer hover:opacity-80 transition-opacity">ArkEngine</span>
        </div>

        <div className="flex items-center gap-3">
          {view !== 'chat' && (
            <button
              onClick={() => setView('chat')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all font-medium text-sm group"
            >
              <MessageSquare size={18} className="text-gray-500 group-hover:text-black transition-colors" />
              <span className="hidden sm:inline">Chat</span>
            </button>
          )}
          {view !== 'papers' && (
            <button
              onClick={() => setView('papers')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all font-medium text-sm group"
            >
              <FileText size={18} className="text-gray-500 group-hover:text-black transition-colors" />
              <span className="hidden sm:inline">Papers</span>
            </button>
          )}
          {view !== 'notes' && (
            <button
              onClick={() => setView('notes')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all font-medium text-sm group"
            >
              <Book size={18} className="text-gray-500 group-hover:text-black transition-colors" />
              <span className="hidden sm:inline">Notes</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-0">
        <AnimatePresence mode="wait">
          {view === 'chat' ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <ChatContainer>
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[60vh] text-center px-4">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Hello, I'm ArkEngine!</h1>
                    <p className="text-gray-500 max-w-md">
                      I'm your academic assistant developed by the ArkEngine Team. Ask me anything about your subjects or chat with me like a friend!
                    </p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => (
                      <MessageBubble key={i} message={msg} />
                    ))}
                    {loading && (
                      <div className="flex justify-start mb-6 w-full">
                        <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-3">
                          <TypingAnimation />
                          <span className="text-sm text-gray-400 font-medium">Thinking...</span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </ChatContainer>
              <ChatInput onSend={sendMessage} loading={loading} />
            </motion.div>
          ) : view === 'papers' ? (
            <motion.div
              key="papers"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="pt-20 px-4 md:px-8 max-w-5xl mx-auto pb-10"
            >
              <Papers />
            </motion.div>
          ) : (
            <motion.div
              key="notes"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="pt-20 px-4 md:px-8 max-w-5xl mx-auto pb-10"
            >
              <Notes />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
