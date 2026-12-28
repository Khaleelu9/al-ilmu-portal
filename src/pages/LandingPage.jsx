import Hero from '../components/home/Hero.jsx';
import AboutLegacy from '../components/home/AboutLegacy.jsx';
import Programs from '../components/home/Programs.jsx';
import WeeklyScheduleSection from '../components/home/WeeklyScheduleSection.jsx';
import AcademicCalendarSection from '../components/home/AcademicCalendarSection.jsx';
import FeedingSection from '../components/home/FeedingSection.jsx';
import GalleryPreview from '../components/home/GalleryPreview.jsx';
import AdmissionCallout from '../components/home/AdmissionCallout.jsx';

export default function LandingPage() {
  return (
    <>
      <Hero />
      <AboutLegacy />
      <Programs />
      <WeeklyScheduleSection />
      <AcademicCalendarSection />
      <FeedingSection />
      <GalleryPreview />
      <AdmissionCallout />
    </>
  );
}
