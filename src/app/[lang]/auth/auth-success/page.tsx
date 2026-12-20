'use client';

import { RxCheckCircled } from "react-icons/rx";
import Link from "@/src/components/locale-link";
import { useLanguage } from "@/src/context/languageContext";

const AuthSuccessPage: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="flex justify-center items-center h-screen"
      style={{
        backgroundImage: 'url(/login-bg.webp)', // Substitua com o caminho da sua imagem
        backgroundSize: 'cover', // Ajusta a imagem para cobrir toda a área
        backgroundPosition: 'center', // Centraliza a imagem
        backgroundRepeat: 'no-repeat' // Não repete a imagem
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: 'var(--login-bg)' // Substitua a cor e a transparência conforme necessário
        }}
      ></div>

      <div className="relative w-100 p-8 rounded-lg shadow-md bg-color_sec text-center text-color_text">
        <div className="flex items-center gap-2 bg-green-700 text-white rounded-lg p-4">
          <RxCheckCircled className="icon" />

          <p>{t('auth.successTitle')}</p>
        </div>

        <div className="mt-4">
          <p>
            {t('auth.successBackPrefix')}

            <Link
              href="/"
              style={{ cursor: "pointer", textDecoration: "underline" }}
            >
              {t('auth.clickHere')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthSuccessPage;