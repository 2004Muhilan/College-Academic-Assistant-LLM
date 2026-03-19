import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

const ChatInput = ({ onSend, loading }) => {
    const [input, setInput] = useState("");
    const [selectedSubject, setSelectedSubject] = useState("General Chat");
    const [selectedMarks, setSelectedMarks] = useState("");

    const subjects = [
        { id: "Machine Learning", label: "Machine Learning" },
        { id: "Cryptography and Network Security", label: "Cryptography and Network Security" },
        { id: "Internet of Things", label: "Internet of Things" },
        { id: "C# & .Net Technologies", label: "C# & .Net Technologies" },
        { id: "Software Quality and Testing", label: "Software Quality and Testing" },
        { id: "Computer Networks", label: "Computer Networks" },
        { id: "Design and Analysis of Algorithms", label: "Design and Analysis of Algorithms" },
        { id: "Database Management Systems", label: "Database Management Systems" },
        { id: "Software Engineering", label: "Software Engineering" }
    ];

    const handleSend = () => {
        if (input.trim() && !loading) {
            onSend(input, selectedSubject, selectedMarks);
            setInput("");
        }
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-gray-200 px-4 py-4 md:px-8 md:py-6 z-20">
            <div className="max-w-[868px] mx-auto relative group flex flex-col gap-3">
                {/* Dropdowns */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 flex-1">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0">RAG Context:</span>
                        <select
                            value={selectedSubject}
                            onChange={(e) => {
                                setSelectedSubject(e.target.value);
                                if (e.target.value === "General Chat") {
                                    setSelectedMarks("");
                                } else if (!selectedMarks || selectedMarks === "") {
                                    setSelectedMarks("2 Marks");
                                }
                            }}
                            className="bg-gray-100 text-gray-700 text-sm rounded-lg border-gray-200 focus:ring-black focus:border-black block w-full p-2.5 outline-none shadow-sm transition-all"
                        >
                            <option value="General Chat">General Chat</option>
                            {subjects.map(sub => (
                                <option key={sub.id} value={sub.id}>
                                    {sub.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="flex items-center gap-2 w-48 shrink-0">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0">Marks:</span>
                        <select
                            value={selectedMarks}
                            onChange={(e) => setSelectedMarks(e.target.value)}
                            disabled={selectedSubject === "General Chat"}
                            className={`text-sm rounded-lg border-gray-200 focus:ring-black focus:border-black block w-full p-2.5 outline-none shadow-sm transition-all ${
                                selectedSubject === "General Chat" ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-100 text-gray-700'
                            }`}
                        >
                            {selectedSubject === "General Chat" ? (
                                <option value="">Select Marks</option>
                            ) : (
                                <>
                                    <option value="2 Marks">2 Marks</option>
                                    <option value="16 Marks">16 Marks</option>
                                </>
                            )}
                        </select>
                    </div>
                </div>

                <div className="relative">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Ask a question..."
                        className="w-full pl-6 pr-16 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-gray-300 shadow-sm text-base transition-all hover:bg-white focus:bg-white"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-black text-white rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md active:scale-95"
                    >
                        {loading ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <Send size={18} className="" />
                        )}
                    </button>
                </div>
            </div>
            <div className="text-center mt-2">
                <p className="text-xs text-gray-400 font-medium tracking-wide">AI can make mistakes. Please verify important information.</p>
            </div>
        </div>
    );
};

export default ChatInput;
