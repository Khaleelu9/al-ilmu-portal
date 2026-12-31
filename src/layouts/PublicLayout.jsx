import { Outlet } from 'react-router-dom';
import Navbar from '../components/home/Navbar.jsx';
import Footer from '../components/home/Footer.jsx';

import { useLang } from '../context/LanguageContext.jsx';

/** Chrome for the public editorial site: sticky navbar + school footer. */
export default function PublicLayout() {
  const { t } = useLang();
  return (
    <div className="public-site flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="ed-ui sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[100] focus:bg-[#162B32] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#F7F5F0]"
      >
        {t('meta.skip')}
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
