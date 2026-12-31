import Hero from '../components/home/Hero.jsx';
import IdentitySection from '../components/home/IdentitySection.jsx';
import PhilosophySection from '../components/home/PhilosophySection.jsx';
import WesternEducation from '../components/home/WesternEducation.jsx';
import IslamiyyaSection from '../components/home/IslamiyyaSection.jsx';
import TahfizSection from '../components/home/TahfizSection.jsx';
import WeeklyRhythm from '../components/home/WeeklyRhythm.jsx';
import DevelopmentContinuum from '../components/home/DevelopmentContinuum.jsx';
import FeedingSection from '../components/home/FeedingSection.jsx';
import PhotoPlates from '../components/home/PhotoPlates.jsx';
import CalendarLedger from '../components/home/CalendarLedger.jsx';
import AdmissionsSection from '../components/home/AdmissionsSection.jsx';
import FaqSection from '../components/home/FaqSection.jsx';
import AdmissionPromo from '../components/home/AdmissionPromo.jsx';
import ContactSection from '../components/home/ContactSection.jsx';

/**
 * Public homepage — complete editorial redesign (Stage 3).
 * Fourteen sections in EN / HA / AR with true RTL document flow.
 * Navbar and footer live in PublicLayout.
 *
 * Section anchors: home · about · philosophy · western · islamiyya · tahfiz ·
 * rhythm · development · school-life · calendar · admissions · faq · contact.
 */
export default function LandingPage() {
  return (
    <>
      <Hero />
      <IdentitySection />
      <PhilosophySection />
      <WesternEducation />
      <IslamiyyaSection />
      <TahfizSection />
      <WeeklyRhythm />
      <DevelopmentContinuum />
      <FeedingSection />
      <PhotoPlates />
      <CalendarLedger />
      <AdmissionsSection />
      <FaqSection />
      <AdmissionPromo />
      <ContactSection />
    </>
  );
}
