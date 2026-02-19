'use client';

import React from 'react';
import { Plus, MessageSquare, Settings, Menu, X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    activeSessionId: string | null;
    onNewChat: () => void;
}

export default function Sidebar({ isOpen, setIsOpen, activeSessionId, onNewChat }: SidebarProps) {
    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <aside className={cn(
                "fixed lg:static inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out z-50 transform",
                isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-0 lg:opacity-0 overflow-hidden"
            )}>
                <div className="flex flex-col h-full p-4">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">History</h2>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="lg:hidden p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* New Chat Button */}
                    <button
                        onClick={onNewChat}
                        className="flex items-center gap-3 w-full p-3 mb-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20 transition-all group"
                    >
                        <div className="p-1 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
                            <Plus className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-sm">New Session</span>
                    </button>

                    {/* Chat List */}
                    <div className="flex-1 overflow-y-auto space-y-2">
                        {[1, 2, 3].map((i) => (
                            <button
                                key={i}
                                className={cn(
                                    "flex items-center gap-3 w-full p-3 rounded-lg text-left transition-all hover:bg-slate-50 dark:hover:bg-slate-800 group",
                                    i === 1 ? "bg-slate-100 dark:bg-slate-800 border-l-2 border-blue-600" : ""
                                )}
                            >
                                <MessageSquare className="w-4 h-4 text-slate-400" />
                                <span className="flex-1 text-sm font-medium truncate text-slate-700 dark:text-slate-200">
                                    Sample Chat Session {i}
                                </span>
                                <Trash2 className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all" />
                            </button>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-800">
                        <button className="flex items-center gap-3 w-full p-3 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                            <Settings className="w-5 h-5" />
                            <span className="text-sm font-medium">Settings</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
