import HeroSection from '../components/ui/HeroSection';
import PopularSearches from '../components/ui/PopularSearches';
import CategoryGrid from '../components/ui/CategoryGrid';
import FeaturedSection from '../components/ui/FeaturedSection';
import CityExplore from '../components/ui/CityExplore';
import VideoSection from '../components/ui/VideoSection';
import AddBusinessCTA from '../components/ui/AddBusinessCTA';

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <PopularSearches />
      <CategoryGrid />
      <FeaturedSection />
      <CityExplore />
      <VideoSection />
      <AddBusinessCTA />
    </div>
  );
}
