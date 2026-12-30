import Hero from '../components/home/Hero.jsx';
import AboutSection from '../components/home/AboutSection.jsx';
import EducationSystem from '../components/home/EducationSystem.jsx';
import WhyChooseUs from '../components/home/WhyChooseUs.jsx';
import AcademicCalendar from '../components/home/AcademicCalendar.jsx';
import GallerySection from '../components/home/GallerySection.jsx';
import AdmissionsJourney from '../components/home/AdmissionsJourney.jsx';
import NewsSection from '../components/home/NewsSection.jsx';

/**
 * Public homepage — complete ground-up redesign (public-homepage-refresh).
 * Fixed light design: milk background (#FAF9F6), dark-ash ink, sky-blue and
 * green accents. Navbar and footer live in PublicLayout.
 *
 * Section ids match the navbar: home · about · academics · calendar ·
 * admissions · contact (footer). Extras: why · gallery · news.
 */
export default function LandingPage() {
  return (
    <>
      <Hero />
      <AboutSection />
      <EducationSystem />
      <WhyChooseUs />
      <AcademicCalendar />
      <GallerySection />
      <AdmissionsJourney />
      <NewsSection />
    </>
  );
}
