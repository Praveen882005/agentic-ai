'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check, User, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
    role: 'user' | 'assistant';
    content: string;
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={cn(
            "flex gap-4 p-6 transition-all duration-300",
            role === 'user'
                ? "bg-blue-50/50 dark:bg-blue-900/5 ml-4 lg:ml-24 rounded-2xl border border-blue-100 dark:border-blue-900/20"
                : "bg-white dark:bg-slate-900 mr-4 lg:mr-24 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800"
        )}>
            <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md",
                role === 'user'
                    ? "bg-gradient-to-br from-blue-500 to-blue-700 text-white"
                    : "bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 text-slate-600 dark:text-slate-300"
            )}>
                {role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            <div className="flex-1 space-y-2 overflow-hidden">
                <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                        {role === 'user' ? 'You' : 'Assistant'}
                    </p>
                    {role === 'assistant' && (
                        <button
                            onClick={() => copyToClipboard(content)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                            title="Copy message"
                        >
                            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                    )}
                </div>

                <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            code({ node, inline, className, children, ...props }: any) {
                                const match = /language-(\w+)/.exec(className || '');
                                const codeString = String(children).replace(/\n$/, '');

                                return !inline && match ? (
                                    <div className="relative group my-4 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-[#282c34] shadow-xl">
                                        <div className="flex items-center justify-between px-4 py-2 bg-slate-100 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{match[1]}</span>
                                            <button
                                                onClick={() => copyToClipboard(codeString)}
                                                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
                                            >
                                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                                            </button>
                                        </div>
                                        <SyntaxHighlighter
                                            style={oneDark}
                                            language={match[1]}
                                            PreTag="div"
                                            customStyle={{
                                                margin: 0,
                                                padding: '1.5rem',
                                                fontSize: '0.9rem',
                                                background: 'transparent',
                                            }}
                                            {...props}
                                        >
                                            {codeString}
                                        </SyntaxHighlighter>
                                    </div>
                                ) : (
                                    <code
                                        className={cn(
                                            "px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-sm font-medium",
                                            className
                                        )}
                                        {...props}
                                    >
                                        {children}
                                    </code>
                                );
                            },
                            p({ children }) {
                                return <p className="mb-4 last:mb-0 leading-relaxed">{children}</p>;
                            },
                            ul({ children }) {
                                return <ul className="list-disc pl-5 mb-4 space-y-2">{children}</ul>;
                            },
                            ol({ children }) {
                                return <ol className="list-decimal pl-5 mb-4 space-y-2">{children}</ol>;
                            },
                            li({ children }) {
                                return <li className="pl-1 text-slate-700 dark:text-slate-300">{children}</li>;
                            },
                            blockquote({ children }) {
                                return (
                                    <blockquote className="border-l-4 border-blue-500 pl-4 py-1 italic bg-blue-50/50 dark:bg-blue-900/10 rounded-r-lg my-4">
                                        {children}
                                    </blockquote>
                                );
                            },
                            table({ children }) {
                                return (
                                    <div className="overflow-x-auto my-6 rounded-xl border border-slate-200 dark:border-slate-800">
                                        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">{children}</table>
                                    </div>
                                );
                            },
                            th({ children }) {
                                return (
                                    <th className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                                        {children}
                                    </th>
                                );
                            },
                            td({ children }) {
                                return <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">{children}</td>;
                            },
                        }}
                    >
                        {content}
                    </ReactMarkdown>
                </div>
            </div>
        </div>
    );
}
