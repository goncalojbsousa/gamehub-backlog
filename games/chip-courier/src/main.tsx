import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { loadLocale, t } from './i18n';
import './index.css';

// Tải chữ của ngôn ngữ đang dùng trước khi vẽ (vi, en có sẵn nên không chờ).
loadLocale().then(() => {
  document.title = t('title.chipCourier');
  createRoot(document.getElementById('root')!).render(<App />);
});
