'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Menu, Sparkles, Loader2, Eraser, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import Sidebar from './sidebar';
import ChatMessage from './chat-message';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export default function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMessage],
                }),
            });

            if (!response.ok) throw new Error('Failed to fetch response');

            const reader = response.body?.getReader();
            const decoder = new TextEncoder();
            let assistantContent = '';

            setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

            while (true) {
                const { done, value } = await reader!.read();
                if (done) break;

                const text = new TextDecoder().decode(value);
                assistantContent += text;

                setMessages((prev) => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content = assistantContent;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages((prev) => [
                ...prev,
                { role: 'assistant', content: '**Error**: Sorry, I encountered an issue connecting to the Agent Middleware. Please make sure the Python server is running at `http://localhost:8000`.' },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const clearChat = () => {
        if (confirm('Are you sure you want to clear this conversation?')) {
            setMessages([]);
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans selection:bg-blue-200 dark:selection:bg-blue-800">
            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                activeSessionId="1"
                onNewChat={() => setMessages([])}
            />

            <main className="flex-1 flex flex-col min-w-0 relative">
                {/* Header */}
                <header className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl z-30 sticky top-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:flex p-1.5 bg-blue-600 rounded-lg shadow-lg shadow-blue-500/20">
                                <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <h1 className="text-sm font-bold truncate">Qwen 2.5 Chat</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={clearChat}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg transition-colors text-slate-500 hover:text-red-500"
                            title="Clear Chat"
                        >
                            <Eraser className="w-5 h-5" />
                        </button>
                        <div className="h-4 w-[1px] bg-slate-200 dark:border-slate-800 mx-2 hidden sm:block" />
                        <a
                            href="https://github.com/lmstudio-ai"
                            target="_blank"
                            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500"
                        >
                            <Github className="w-5 h-5" />
                        </a>
                    </div>
                </header>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-800 p-4 lg:p-8">
                    <div className="max-w-5xl mx-auto space-y-8 pb-32">
                        <AnimatePresence initial={false}>
                            {messages.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8"
                                >
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 dark:opacity-40 animate-pulse" />
                                        <div className="relative w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl rotate-3">
                                            <Sparkles className="w-12 h-12 text-white" />
                                        </div>
                                    </div>
                                    <div className="max-w-md space-y-3">
                                        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                                            Modern AI Experience
                                        </h2>
                                        <p className="text-slate-500 dark:text-slate-400 text-lg">
                                            Secure, local, and powerful. Explore the capabilities of the Qwen model.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
                                        {['Explain quantum computing', 'Write a React component', 'Plan a travel itinerary', 'Debug a Python script'].map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                onClick={() => setInput(suggestion)}
                                                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-left text-sm font-medium hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-md group"
                                            >
                                                <span className="group-hover:text-blue-600 transition-colors uppercase text-[10px] font-bold text-slate-400 mb-1 block">Try asking</span>
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            ) : (
                                messages.map((m, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <ChatMessage role={m.role} content={m.content} />
                                    </motion.div>
                                ))
                            )}
                        </AnimatePresence>
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Floating Input Area */}
                <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-8 pointer-events-none">
                    <div className="max-w-4xl mx-auto pointer-events-auto">
                        <form
                            onSubmit={handleSubmit}
                            className="relative group bg-white dark:bg-slate-900 p-2 pl-6 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all flex items-end gap-2"
                        >
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSubmit(e);
                                    }
                                }}
                                placeholder="Message Qwen..."
                                className="flex-1 max-h-48 py-4 bg-transparent border-none focus:outline-none focus:ring-0 resize-none text-slate-900 dark:text-slate-100 placeholder-slate-400 font-medium"
                                rows={1}
                                style={{ height: 'auto', minHeight: '56px' }}
                            />
                            <button
                                type="submit"
                                disabled={isLoading || !input.trim()}
                                className={cn(
                                    "p-3 rounded-2xl shadow-lg transition-all mb-1 mr-1",
                                    !input.trim() || isLoading
                                        ? "bg-slate-100 dark:bg-slate-800 text-slate-400"
                                        : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20 active:scale-95"
                                )}
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Send className="w-5 h-5" />
                                )}
                            </button>
                        </form>
                        <p className="text-center text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-[0.2em]">
                            Powered by LM Studio & Next.js
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
