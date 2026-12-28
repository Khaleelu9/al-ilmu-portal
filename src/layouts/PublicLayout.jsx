import { Outlet } from 'react-router-dom';
import Navbar from '../components/home/Navbar.jsx';
import Footer from '../components/home/Footer.jsx';

/** Chrome for the public marketing site: sticky glass navbar + contact footer. */
export default function PublicLayout() {
  return (
    <div className="public-site min-h-screen flex flex-col bg-brand-slate">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
