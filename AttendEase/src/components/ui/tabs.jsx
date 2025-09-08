import * as React from "react";

const TabsContext = React.createContext({ activeTab: '', setActiveTab: () => {} });

export function Tabs({ defaultValue, onValueChange, className = "", children }) {
  const [activeTab, setActiveTab] = React.useState(defaultValue);

  const handleTabChange = (value) => {
    setActiveTab(value);
    if (onValueChange) {
      onValueChange(value);
    }
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange }}>
      <div className={`w-full ${className}`}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className = "", children }) {
  return (
    <div className={`inline-flex rounded-xl bg-white/10 backdrop-blur-lg border border-white/20 p-1 text-purple-200 shadow-lg ${className}`}>
      {children}
    </div>
  );
}

export function TabsTrigger({ value, children }) {
  const { activeTab, setActiveTab } = React.useContext(TabsContext);
  const isActive = value === activeTab;

  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
        isActive
          ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/25"
          : "text-purple-200 hover:text-white hover:bg-white/10"
      }`}
      onClick={() => {
        setActiveTab(value);
        window.dispatchEvent(new CustomEvent('facultyTabChange', { detail: value }));
      }}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children }) {
  const { activeTab } = React.useContext(TabsContext);
  return value === activeTab ? <div className="mt-6">{children}</div> : null;
}
import { useState } from 'react';
