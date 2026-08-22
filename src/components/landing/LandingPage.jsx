import CTASection from "./CTASection";
import FeatureSection from "./FeatureSection";
import HeroSection from "./HeroSection";
import LandingFooter from "./LandingFooter";
import LandingHeader from "./LandingHeader";
import SearchAndGroupSection from "./SearchAndGroupSection";
import WorkflowSection from "./WorkflowSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <LandingHeader />
      <main>
        <HeroSection />
        <FeatureSection />
        <SearchAndGroupSection />
        <WorkflowSection />
        <CTASection />
      </main>
      <LandingFooter />
    </div>
  );
}
