import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import SkiSeason from '../components/sections/SkiSeason';
import CorporatePromo from '../components/sections/CorporatePromo';
import UpcomingCamps from '../components/sections/UpcomingCamps';
import Directions from '../components/sections/Directions';
import Philosophy from '../components/sections/Philosophy';
import TrainingFormats from '../components/sections/TrainingFormats';
import Trainers from '../components/sections/Trainers';
import Testimonials from '../components/sections/Testimonials';
import CTA from '../components/sections/CTA';
import Gallery from '../components/sections/Gallery';
import Certificate from '../components/sections/Certificate';
import ClubLoyalty from '../components/sections/ClubLoyalty';
import Partners from '../components/sections/Partners';
import Vacancies from '../components/sections/Vacancies';
import Locations from '../components/sections/Locations';
import DynamicSections from '../components/sections/DynamicSections';

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      {/* Три канала, которые школа продаёт сейчас: лыжи, корпоратив, сборы */}
      <SkiSeason />
      <CorporatePromo />
      <UpcomingCamps />
      <Philosophy />
      <Directions />
      <TrainingFormats />
      <Locations />
      <Certificate />
      <ClubLoyalty />
      <Trainers />
      <Partners />
      <Testimonials />
      <Vacancies />
      <Gallery />
      <DynamicSections />
      <CTA />
    </>
  );
}
