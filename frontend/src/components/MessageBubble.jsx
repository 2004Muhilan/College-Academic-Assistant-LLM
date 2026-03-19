import React from 'react';
import { motion } from 'framer-motion';
import { User, Bot, FileText, Download } from 'lucide-react';
import StructuredResponse from '../StructuredResponse';

const MessageBubble = ({ message }) => {
    const isUser = message.role === 'user';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
        >
            <div className={`flex max-w-[calc(90%+100px)] md:max-w-[calc(80%+100px)] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full hidden md:flex items-center justify-center shadow-sm ${isUser ? 'bg-black text-white' : 'bg-white border border-gray-100 text-gray-700'
                    }`}>
                    {isUser ? <User size={16} /> : <Bot size={18} />}
                </div>

                {/* Bubble */}
                <div
                    className={`px-5 py-4 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed overflow-hidden ${isUser
                        ? 'bg-black text-white rounded-tr-none'
                        : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                        }`}
                >
                    {isUser ? (
                        message.content
                    ) : (
                        <StructuredResponse text={message.content} />
                    )}

                    {/* Files */}
                    {!isUser && message.files && message.files.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-gray-100 w-full">
                            <p className="text-xs text-gray-400 mb-2 font-semibold uppercase tracking-wider flex items-center gap-1">
                                <FileText size={12} /> Referenced Papers
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {message.files.map((file, idx) => (
                                    <a
                                        key={idx}
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 pl-3 pr-2 py-1.5 bg-gray-50 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-100 hover:text-black transition-all border border-gray-200 group"
                                    >
                                        <span className="truncate max-w-[150px]">{file.name}</span>
                                        <span className="p-1 bg-white rounded-md border border-gray-100 text-gray-400 group-hover:text-black transition-colors">
                                            <Download size={10} />
                                        </span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default MessageBubble;
