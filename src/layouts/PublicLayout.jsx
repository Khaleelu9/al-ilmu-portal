import { Outlet } from 'react-router-dom';
import Navbar from '../components/home/Navbar.jsx';
import Footer from '../components/home/Footer.jsx';
import '../styles/public-homepage.css';

/** Public marketing site only; portal routes retain their own layout and theme. */
export default function PublicLayout() {
  return (
    <div className="public-site min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
