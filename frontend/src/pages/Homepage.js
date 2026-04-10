import React from 'react';
import ScrollingRateBar from '../components/ScrollingRateBar';
import HeroSection from '../components/HeroSection';
import RateSection from '../components/RateSection';
import TrustStats from '../components/TrustStats';
import FeaturesSection from '../components/FeaturesSection';
import RecentWithdrawalsTable from '../components/RecentWithdrawalsTable';
import AboutSupport from '../components/AboutSupport';

const Homepage = () => {
  return (
    <div data-testid="homepage">
      <ScrollingRateBar />
      <HeroSection />
      <RateSection />
      <TrustStats />
      <FeaturesSection />
      <RecentWithdrawalsTable />
      <AboutSupport />
    </div>
  );
};

export default Homepage;