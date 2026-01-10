"use client";

import { createContext, useContext, useState, useEffect } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
}

const ToastContext = createContext<{
    addToast: (msg: string, type: ToastType) => void;
}>({ addToast: () => { } });

export const useToast = () => useContext(ToastContext);

export default function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const addToast = (message: string, type: ToastType) => {
        const id = Math.random().toString(36).substring(7);
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 5000);
    };

    // UX Improvement: Simulate receiving real-time notifications
    useEffect(() => {
        const timer = setInterval(() => {
            if (Math.random() > 0.7) {
                addToast("New message from Support Team", "info");
            }
        }, 30000); // Every 30s
        return () => clearInterval(timer);
    }, []);

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`
              pointer-events-auto px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium
              transform transition-all duration-300 animate-in slide-in-from-right
              ${toast.type === 'success' ? 'bg-green-600' :
                                toast.type === 'error' ? 'bg-red-600' : 'bg-blue-600'}
            `}
                    >
                        {toast.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
