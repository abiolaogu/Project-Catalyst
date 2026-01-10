"use client";

import { useEffect, useState, useRef } from 'react';

export default function SearchModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Cmd+K or Ctrl+K
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen((prev) => !prev);
            }
            // Escape
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen]);

    const handleSearch = async (val: string) => {
        setQuery(val);
        if (val.length < 2) {
            setResults([]);
            return;
        }

        setIsLoading(true);
        // Simulate API call to search-service
        // In production: fetch(`/api/search?q=${val}`)
        await new Promise(r => setTimeout(r, 300));
        setResults([
            { title: `Log: Error in Payment Gateway`, type: "log", time: "2 min ago" },
            { title: `Documentation: How to provision SMSC`, type: "docs", time: "Updated yesterday" },
            { title: `User: John Doe`, type: "user", time: "Active now" },
        ].filter(i => i.title.toLowerCase().includes(val.toLowerCase())));
        setIsLoading(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] px-4">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={() => setIsOpen(false)}
            />

            {/* Modal */}
            <div className="relative w-full max-w-2xl bg-[#1e293b]/90 border border-white/10 shadow-2xl rounded-2xl overflow-hidden backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-200">

                {/* Search Input */}
                <div className="flex items-center border-b border-white/10 px-4 py-4">
                    <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        ref={inputRef}
                        type="text"
                        className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 text-lg"
                        placeholder="Search logs, docs, users... (Type 'error' or 'user')"
                        value={query}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                        <kbd className="hidden sm:inline-block px-2 py-1 bg-white/5 border border-white/10 rounded text-xs text-gray-400 font-sans">
                            ESC
                        </kbd>
                    </div>
                </div>

                {/* Results Area */}
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    {isLoading && (
                        <div className="p-4 text-center text-gray-500">Searching...</div>
                    )}

                    {!isLoading && results.length > 0 && (
                        <div className="space-y-1">
                            <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                Results
                            </div>
                            {results.map((res, i) => (
                                <button
                                    key={i}
                                    className="w-full flex items-center px-4 py-3 text-left text-gray-300 hover:bg-white/5 hover:text-white rounded-lg group transition-colors"
                                >
                                    <div className={`p-2 rounded-md mr-4 ${res.type === 'log' ? 'bg-red-500/20 text-red-400' :
                                            res.type === 'docs' ? 'bg-blue-500/20 text-blue-400' :
                                                'bg-green-500/20 text-green-400'
                                        }`}>
                                        {res.type === 'log' && <span className="text-xl">⚠️</span>}
                                        {res.type === 'docs' && <span className="text-xl">📚</span>}
                                        {res.type === 'user' && <span className="text-xl">👤</span>}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-medium text-white">{res.title}</div>
                                        <div className="text-sm text-gray-500 mt-0.5">{res.time}</div>
                                    </div>
                                    <svg className="w-4 h-4 text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                            ))}
                        </div>
                    )}

                    {!isLoading && query.length > 0 && results.length === 0 && (
                        <div className="p-8 text-center text-gray-500">
                            No results found for "{query}"
                        </div>
                    )}

                    {query.length === 0 && (
                        <div className="p-8 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 mb-4">
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-white">Global Search</h3>
                            <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
                                Search across logs, metrics, documentation, and user data instantly.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-white/10 px-4 py-3 bg-white/5 flex justify-between items-center text-xs text-gray-500">
                    <div className="flex gap-4">
                        <span>Powered by Quickwit</span>
                        <span className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                            Index Online
                        </span>
                    </div>
                    <div>
                        Search Services v1.0
                    </div>
                </div>
            </div>
        </div>
    );
}
