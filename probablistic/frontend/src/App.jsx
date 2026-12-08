import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import SampleImageSelector from './components/SampleImageSelector';
import DashboardView from './views/DashboardView';
import DenoisingView from './views/DenoisingView';
import EstimationView from './views/EstimationView';
import RSVDView from './views/RSVDView';
import GalleryView from './views/GalleryView';
import { fetchSamples, checkHealth } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [samples, setSamples] = useState([]);
  const [activeImage, setActiveImage] = useState(null);
  const [isBackendHealthy, setIsBackendHealthy] = useState(false);
  const [isSampleModalOpen, setIsSampleModalOpen] = useState(false);
  const [recommendedRankFromEstimation, setRecommendedRankFromEstimation] = useState(null);

  useEffect(() => {
    checkHealth()
      .then(() => setIsBackendHealthy(true))
      .catch(() => setIsBackendHealthy(false));

    fetchSamples()
      .then((data) => {
        if (data.samples && data.samples.length > 0) {
          setSamples(data.samples);
          setActiveImage(data.samples[0]);
        }
      })
      .catch((err) => console.error('Error fetching samples:', err));
  }, []);

  const handleRunDemo = () => {
    if (samples.length > 0) {
      setActiveImage(samples[0]);
    }
    setActiveTab('denoising');
  };

  const handleApplyThresholdToDenoising = (recRank) => {
    setRecommendedRankFromEstimation(recRank);
    setActiveTab('denoising');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      <Navbar
        activeImageInfo={activeImage}
        isBackendHealthy={isBackendHealthy}
        onOpenSamples={() => setIsSampleModalOpen(true)}
      />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar activeTab={activeTab} onSelectTab={setActiveTab} />

        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              onSelectTab={setActiveTab}
              onRunDemo={handleRunDemo}
              activeImage={activeImage}
            />
          )}

          {activeTab === 'denoising' && (
            <DenoisingView
              activeImage={activeImage}
              setActiveImage={setActiveImage}
              onNavigateToEstimation={() => setActiveTab('estimation')}
              initialRank={recommendedRankFromEstimation}
            />
          )}

          {activeTab === 'estimation' && (
            <EstimationView
              activeImage={activeImage}
              onApplyThresholdToDenoising={handleApplyThresholdToDenoising}
            />
          )}

          {activeTab === 'rsvd' && (
            <RSVDView activeImage={activeImage} />
          )}

          {activeTab === 'gallery' && (
            <GalleryView
              samples={samples}
              activeImage={activeImage}
              onSelectSample={(sample) => setActiveImage(sample)}
              onNavigateToDenoise={() => setActiveTab('denoising')}
            />
          )}
        </main>
      </div>

      {isSampleModalOpen && (
        <SampleImageSelector
          samples={samples}
          selectedId={activeImage?.id}
          onSelect={(sample) => setActiveImage(sample)}
          onClose={() => setIsSampleModalOpen(false)}
        />
      )}
    </div>
  );
}
