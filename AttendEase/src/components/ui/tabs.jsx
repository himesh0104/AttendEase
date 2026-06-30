import * as React from "react";
import { useState } from 'react';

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
    <div className={`inline-flex rounded-xl bg-ae-bg-surface border border-ae-border-subtle p-1 text-gray-400 ${className}`}>
      {children}
    </div>
  );
}

export function TabsTrigger({ value, children }) {
  const { activeTab, setActiveTab } = React.useContext(TabsContext);
  const isActive = value === activeTab;

  return (
    <button
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-ae-bg-elevated text-white shadow-sm"
          : "text-gray-400 hover:text-white hover:bg-ae-bg-hover"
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
