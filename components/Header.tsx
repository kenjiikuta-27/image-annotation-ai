
import React from 'react';
import { Language } from '../types';
import { useLocalization } from '../constants';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const Header: React.FC<HeaderProps> = ({ language, setLanguage }) => {
  const t = useLocalization(language);

  return (
    <header className="bg-base-200 shadow-md p-4 flex justify-between items-center">
      <h1 className="text-2xl font-bold text-white tracking-wide">{t('title')}</h1>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setLanguage('en')}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            language === 'en' ? 'bg-secondary text-white' : 'bg-base-300 hover:bg-gray-600'
          }`}
        >
          English
        </button>
        <button
          onClick={() => setLanguage('ja')}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            language === 'ja' ? 'bg-secondary text-white' : 'bg-base-300 hover:bg-gray-600'
          }`}
        >
          日本語
        </button>
      </div>
    </header>
  );
};

export default Header;
