import { Outlet } from 'react-router-dom';
import Navbar from '../components/home/Navbar.jsx';
import Footer from '../components/home/Footer.jsx';

/** Chrome for the public marketing site: sticky frosted navbar + school footer. */
export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#374151]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
