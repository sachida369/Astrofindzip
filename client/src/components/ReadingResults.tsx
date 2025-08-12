import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ReadingResultsProps {
  result: any;
  serviceName: string;
  onNewReading: () => void;
}

export default function ReadingResults({ result, serviceName, onNewReading }: ReadingResultsProps) {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Astrology Reading - WitchCard.Shop',
        text: 'Check out my personalized astrology reading!',
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleDownload = () => {
    alert('PDF download feature coming soon!');
  };

  const renderReadingContent = () => {
    if (!result.data) return null;

    const data = result.data;
    const service = result.service || serviceName.toLowerCase();
    
    // Handle both API and mock data structures
    const actualData = data.data || data;

    if (service.includes('horoscope') || actualData.sign) {
      return (
        <div className="space-y-4">
          <Card className="bg-neon-purple/10 border-neon-purple/30">
            <CardHeader>
              <CardTitle className="text-neon-cyan">Daily Horoscope - {actualData.sign}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-gray-300">{actualData.prediction}</p>
              {actualData.generalPrediction && (
                <div className="p-3 bg-space-blue/30 rounded-lg">
                  <h4 className="text-neon-cyan font-semibold mb-2">General</h4>
                  <p className="text-gray-300 text-sm">{actualData.generalPrediction}</p>
                </div>
              )}
              {actualData.lovePrediction && (
                <div className="p-3 bg-space-blue/30 rounded-lg">
                  <h4 className="text-electric-pink font-semibold mb-2">Love</h4>
                  <p className="text-gray-300 text-sm">{actualData.lovePrediction}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="text-center p-3 bg-space-blue/30 rounded-lg">
                  <div className="text-electric-pink font-semibold">Lucky Number</div>
                  <div className="text-2xl text-white">{actualData.luckyNumber}</div>
                </div>
                <div className="text-center p-3 bg-space-blue/30 rounded-lg">
                  <div className="text-electric-pink font-semibold">Lucky Color</div>
                  <div className="text-lg text-white">{actualData.luckyColor}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (service.includes('pastlife') || actualData.era) {
      return (
        <div className="space-y-4">
          <Card className="bg-electric-pink/10 border-electric-pink/30">
            <CardHeader>
              <CardTitle className="text-electric-pink">Past Life Reading</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Your Past Life</h4>
                <p className="text-gray-300">Era: {actualData.era}</p>
                <p className="text-gray-300">Role: {actualData.role}</p>
                {actualData.pastLifeDescription && (
                  <p className="text-gray-300 mt-2">{actualData.pastLifeDescription}</p>
                )}
              </div>
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Karma Lessons</h4>
                <p className="text-gray-300">{actualData.karmaLessons}</p>
              </div>
              {actualData.lifeLesson && (
                <div className="p-4 bg-space-blue/30 rounded-lg">
                  <h4 className="text-neon-purple font-semibold mb-2">Life Lesson</h4>
                  <p className="text-gray-300">{actualData.lifeLesson}</p>
                </div>
              )}
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Strengths</h4>
                <ul className="text-gray-300">
                  {actualData.strengths?.map((strength: string, index: number) => (
                    <li key={index}>• {strength}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (service.includes('compatibility') || actualData.yourSign) {
      return (
        <div className="space-y-4">
          <Card className="bg-neon-cyan/10 border-neon-cyan/30">
            <CardHeader>
              <CardTitle className="text-neon-cyan">Love Compatibility</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-6 bg-gradient-to-r from-neon-purple/20 to-electric-pink/20 rounded-lg">
                <div className="text-3xl font-bold text-electric-pink mb-2">{actualData.compatibilityScore}%</div>
                <div className="text-lg text-white">{actualData.overallMatch} Match</div>
                <div className="text-gray-300 mt-2">{actualData.yourSign} + {actualData.partnerSign}</div>
              </div>
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Relationship Strengths</h4>
                <ul className="text-gray-300">
                  {actualData.strengths?.map((strength: string, index: number) => (
                    <li key={index}>• {strength}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-electric-pink font-semibold mb-2">Areas to Work On</h4>
                <ul className="text-gray-300">
                  {actualData.challenges?.map((challenge: string, index: number) => (
                    <li key={index}>• {challenge}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-purple font-semibold mb-2">Advice</h4>
                <p className="text-gray-300">{actualData.advice}</p>
              </div>
              {actualData.gunaMatching && (
                <div className="p-4 bg-space-blue/30 rounded-lg">
                  <h4 className="text-neon-cyan font-semibold mb-2">Guna Matching</h4>
                  {Object.entries(actualData.gunaMatching).map(([key, value]: [string, any]) => (
                    <div key={key} className="mb-1">
                      <span className="text-electric-pink font-medium capitalize">{key}:</span>
                      <span className="text-gray-300 ml-2">{value}</span>
                    </div>
                  ))}
                  <div className="mt-3 p-2 bg-neon-purple/20 rounded">
                    <span className="text-neon-cyan font-semibold">Overall: </span>
                    <span className="text-white">{actualData.overallGuna}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    // Default case - Kundli
    return (
      <div className="space-y-4">
        <Card className="bg-neon-purple/10 border-neon-purple/30">
          <CardHeader>
            <CardTitle className="text-neon-purple">Birth Chart Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-space-blue/30 rounded-lg">
                <div className="text-electric-pink font-semibold">Ascendant</div>
                <div className="text-white">{actualData.ascendant}</div>
              </div>
              <div className="text-center p-3 bg-space-blue/30 rounded-lg">
                <div className="text-electric-pink font-semibold">Moon Sign</div>
                <div className="text-white">{actualData.moonSign}</div>
              </div>
              <div className="text-center p-3 bg-space-blue/30 rounded-lg">
                <div className="text-electric-pink font-semibold">Sun Sign</div>
                <div className="text-white">{actualData.sunSign}</div>
              </div>
            </div>
            {actualData.birthDetails && (
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Birth Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-electric-pink">Date:</span> <span className="text-gray-300">{actualData.birthDetails.date}</span></div>
                  <div><span className="text-electric-pink">Time:</span> <span className="text-gray-300">{actualData.birthDetails.time}</span></div>
                  <div><span className="text-electric-pink">Place:</span> <span className="text-gray-300">{actualData.birthDetails.place}</span></div>
                </div>
              </div>
            )}
            {actualData.planetary_positions && (
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Planetary Positions</h4>
                {Object.entries(actualData.planetary_positions).map(([planet, position]: [string, any]) => (
                  <div key={planet} className="mb-2">
                    <span className="text-electric-pink font-medium">{planet}:</span>
                    <span className="text-gray-300 ml-2 text-sm">{position}</span>
                  </div>
                ))}
              </div>
            )}
            {actualData.dasha_period && (
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-cyan font-semibold mb-2">Current Dasha Period</h4>
                <p className="text-gray-300">{actualData.dasha_period}</p>
              </div>
            )}
            {actualData.recommendations && (
              <div className="p-4 bg-space-blue/30 rounded-lg">
                <h4 className="text-neon-purple font-semibold mb-2">Recommendations</h4>
                <p className="text-gray-300">{actualData.recommendations}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <section id="results-section">
      <div className="max-w-4xl mx-auto glass-effect rounded-3xl p-8 neon-border">
        <h3 className="text-3xl font-orbitron text-center mb-8 gradient-text">Your Cosmic Reading</h3>
        
        {/* Reading Header */}
        <div className="text-center p-6 bg-gradient-to-r from-neon-purple/20 to-neon-cyan/20 rounded-xl border border-neon-purple/30 mb-8">
          <h4 className="text-xl font-semibold text-neon-cyan mb-2">{serviceName}</h4>
          <p className="text-gray-300">Generated on {new Date().toLocaleDateString()}</p>
          {result.source && (
            <p className="text-sm text-neon-purple mt-1">
              Source: {result.source === 'prokerala' ? 'Prokerala API' : 'Enhanced Vedic Astrology'}
            </p>
          )}
        </div>
        
        {/* Reading Content */}
        <div className="mb-8">
          {renderReadingContent()}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={handleShare}
            className="px-6 py-3 bg-gradient-to-r from-neon-cyan to-electric-pink text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300"
          >
            Share Reading
          </Button>
          <Button 
            onClick={handleDownload}
            className="px-6 py-3 bg-gradient-to-r from-electric-pink to-neon-purple text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300"
          >
            Download PDF
          </Button>
          <Button 
            onClick={onNewReading}
            className="px-6 py-3 bg-gradient-to-r from-neon-purple to-neon-cyan text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300"
          >
            New Reading
          </Button>
        </div>
      </div>
    </section>
  );
}