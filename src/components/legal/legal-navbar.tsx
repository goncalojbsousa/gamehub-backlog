import Link from '@/src/components/locale-link';
import React from 'react'
import { useLanguage } from '@/src/context/languageContext';

const LegalNavbar = () => {
  const { t } = useLanguage();

  return (
    <div className="mb-6">
      <nav className="flex items-center space-x-1 bg-color_sec rounded-lg p-2 shadow-sm border border-border_detail">
        <Link 
          href="/terms" 
          className="px-4 py-2 rounded-md text-color_text_sec hover:text-color_text hover:bg-color_hover transition duration-200 font-medium"
        >
          {t('legal.navTerms')}
        </Link>
        <Link 
          href="/privacy" 
          className="px-4 py-2 rounded-md text-color_text_sec hover:text-color_text hover:bg-color_hover transition duration-200 font-medium"
        >
          {t('legal.navPrivacy')}
        </Link>
      </nav>
    </div>
  )
}

export default LegalNavbar;