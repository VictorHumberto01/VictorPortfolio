"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  // Restore the saved choice, or default to PT for Portuguese browsers.
  useEffect(() => {
    const saved = localStorage.getItem('lang');
    const next = saved === 'en' || saved === 'pt'
      ? saved
      : navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en';
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading browser-only state after hydration
    setLanguageState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
  }, [language]);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    localStorage.setItem('lang', lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'en' ? 'pt' : 'en');
  }, [language, setLanguage]);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
