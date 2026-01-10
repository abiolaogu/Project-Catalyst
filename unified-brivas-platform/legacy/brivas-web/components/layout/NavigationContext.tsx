"use client"
import React, { createContext, useContext, useState } from 'react';

interface NavigationContextType {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (value: boolean) => void;
  activeNav: string;
  setActiveNav: (value: string) => void;
  expandedItems: string[];
  setExpandedItems: (value: string[] | ((prev: string[]) => string[])) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeNav, setActiveNav] = useState('/dashboard');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  // const [isloading, setIsLoading] = useState(false);
  

  return (
    <NavigationContext.Provider value={{
      isSidebarOpen,
      setIsSidebarOpen,
      activeNav,
      setActiveNav,
      expandedItems,
      setExpandedItems
    }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}