import { useState } from "react";
import ServiceCard from "@/components/ServiceCard";
import ReadingForm from "@/components/ReadingForm";
import ReadingResults from "@/components/ReadingResults";
import { images } from '@/assets/images';

export default function Home() {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<number>(0);
  const [readingResult, setReadingResult] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);

  const services = [
    {
      id: "horoscope",
      title: "Free Daily Horoscope",
      icon: "⭐",
      description: "Get your personalized daily cosmic forecast",
      price: 0,
      gradient: "from-neon-purple to-neon-cyan"
    },
    {
      id: "pastlife",
      title: "Past Life Reading", 
      icon: "🔍",
      description: "Discover your soul's ancient journey",
      price: 20,
      gradient: "from-electric-pink to-neon-purple"
    },
    {
      id: "kundli",
      title: "Kundli / Birth Chart",
      icon: "◯",
      description: "Complete astrological blueprint of your life", 
      price: 20,
      gradient: "from-neon-purple to-neon-cyan"
    },
    {
      id: "compatibility",
      title: "Love Compatibility",
      icon: "♡",
      description: "Explore your cosmic connection with your partner",
      price: 20,
      gradient: "from-neon-cyan to-electric-pink"
    }
  ];

  const handleServiceSelect = (serviceId: string, price: number) => {
    setSelectedService(serviceId);
    setSelectedPrice(price);
    setShowResults(false);
  };

  const handleReadingComplete = (result: any) => {
    setReadingResult(result);
    setShowResults(true);
  };

  const handleNewReading = () => {
    setSelectedService(null);
    setSelectedPrice(0);
    setReadingResult(null);
    setShowResults(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="font-inter text-white min-h-screen w-full relative">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-10 left-10 w-64 h-64 bg-neon-purple opacity-10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-neon-cyan opacity-10 rounded-full blur-3xl animate-pulse-slow" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-32 h-32 bg-electric-pink opacity-10 rounded-full blur-2xl animate-float"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 text-center py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center mb-8">
            <img 
              src={images.cosmicLogo} 
              alt="WitchCard.Shop Cosmic Logo" 
              className="w-20 h-20 mr-4 opacity-90"
            />
            <h1 className="font-orbitron text-5xl md:text-7xl font-black neon-text animate-glow">
              WitchCard.Shop
            </h1>
          </div>
          <p className="text-xl md:text-2xl gradient-text font-medium mb-6">
            Your Gateway to the Cosmic Universe
          </p>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg leading-relaxed">
            Unlock the secrets of your destiny with professional astrology readings powered by ancient wisdom and cutting-edge technology.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 pb-20">
        
        {/* Services Grid */}
        <section className="mb-16">
          <h2 className="text-3xl md:text-4xl font-orbitron text-center mb-12 gradient-text">Choose Your Cosmic Journey</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {services.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                isSelected={selectedService === service.id}
                onSelect={() => handleServiceSelect(service.id, service.price)}
              />
            ))}
          </div>
        </section>

        {/* Form Section */}
        {selectedService && !showResults && (
          <ReadingForm
            selectedService={selectedService}
            selectedPrice={selectedPrice}
            serviceName={services.find(s => s.id === selectedService)?.title || ""}
            onReadingComplete={handleReadingComplete}
          />
        )}

        {/* Results Section */}
        {showResults && readingResult && (
          <ReadingResults
            result={readingResult}
            serviceName={services.find(s => s.id === selectedService)?.title || ""}
            onNewReading={handleNewReading}
          />
        )}

        {/* Trust Indicators */}
        <section className="mt-16 text-center">
          <div className="max-w-4xl mx-auto glass-effect rounded-2xl p-8">
            <h3 className="text-2xl font-orbitron mb-6 gradient-text">Why Choose WitchCard.Shop?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl mb-3">🔒</div>
                <h4 className="text-lg font-semibold text-neon-cyan mb-2">Secure & Private</h4>
                <p className="text-gray-300 text-sm">Your personal data is encrypted and never shared</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-3">⚡</div>
                <h4 className="text-lg font-semibold text-electric-pink mb-2">Instant Results</h4>
                <p className="text-gray-300 text-sm">Get your reading immediately after payment</p>
              </div>
              <div className="text-center">
                <div className="text-3xl mb-3">🎯</div>
                <h4 className="text-lg font-semibold text-neon-purple mb-2">Accurate Predictions</h4>
                <p className="text-gray-300 text-sm">Powered by advanced Vedic astrology algorithms</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 px-4 border-t border-cosmic-blue/30 mt-20">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-400 mb-4">© 2024 WitchCard.Shop. All rights reserved.</p>
          <p className="text-sm text-gray-500">Professional astrology readings for entertainment purposes only.</p>
        </div>
      </footer>
    </div>
  );
}
