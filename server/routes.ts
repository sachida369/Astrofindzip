import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { astroRequestSchema, paymentOrderSchema } from "@shared/schema";
import axios from "axios";

// Real Razorpay integration
import Razorpay from 'razorpay';

const getRazorpayInstance = () => {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    return new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return null;
};

// Fallback mock for when keys aren't available
const mockRazorpay = {
  orders: {
    create: async (options: any) => ({
      id: `order_${Date.now()}`,
      amount: options.amount,
      currency: options.currency,
      receipt: options.receipt,
      status: "created"
    })
  }
};

// Utility functions for Prokerala API integration
function getCoordinatesFromPlace(place: string): string {
  // Mock coordinates - in production, use geocoding service
  const mockCoordinates: { [key: string]: string } = {
    "mumbai": "19.0760,72.8777",
    "delhi": "28.7041,77.1025",
    "bangalore": "12.9716,77.5946",
    "chennai": "13.0827,80.2707",
    "kolkata": "22.5726,88.3639",
    "hyderabad": "17.3850,78.4867"
  };
  
  const cleanPlace = place.toLowerCase().replace(/[^a-z]/g, '');
  return mockCoordinates[cleanPlace] || "19.0760,72.8777"; // Default to Mumbai
}

function formatDateTimeForAPI(date: string, time: string): string {
  // Convert YYYY-MM-DD and HH:MM to ISO 8601 format with IST timezone
  const datetime = new Date(`${date}T${time}:00+05:30`);
  return datetime.toISOString().replace('Z', '+05:30');
}

function getZodiacSignFromDate(dateStr: string): string {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  
  // Zodiac sign calculations
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'aries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'taurus';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'gemini';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'leo';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'virgo';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'scorpio';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'sagittarius';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'capricorn';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'aquarius';
  return 'pisces';
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create payment order
  app.post("/api/create-order", async (req, res) => {
    try {
      const { amount } = paymentOrderSchema.parse(req.body);
      
      const razorpayInstance = getRazorpayInstance();
      let order;
      
      if (razorpayInstance) {
        // Use real Razorpay
        order = await razorpayInstance.orders.create({
          amount: amount * 100, // Convert to paise
          currency: "INR",
          receipt: "receipt_" + Date.now(),
        });
      } else {
        // Fallback to mock
        order = await mockRazorpay.orders.create({
          amount: amount * 100,
          currency: "INR",
          receipt: "receipt_" + Date.now(),
        });
      }
      
      res.json({
        ...order,
        razorpay_key: process.env.RAZORPAY_KEY_ID || "test_key"
      });
    } catch (err: any) {
      console.error("Payment order creation error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Astrology API route
  app.post("/api/astro", async (req, res) => {
    try {
      const requestData = astroRequestSchema.parse(req.body);
      const { product, dob, tob, pob, partnerDob, partnerTob, partnerPob } = requestData;
      
      // Determine price
      const price = product === "horoscope" ? 0 : 20;
      
      // Create reading record
      const birthData = { dob, tob, pob };
      const partnerData = product === "compatibility" && partnerDob && partnerTob && partnerPob 
        ? { dob: partnerDob, tob: partnerTob, pob: partnerPob }
        : null;
      
      const reading = await storage.createReading({
        service: product,
        birthData,
        partnerData,
        price,
      });

      let astroData;
      
      // Check if API keys are available for real Prokerala API calls
      if (process.env.PROKERALA_API_KEY && process.env.PROKERALA_API_SECRET) {
        try {
          astroData = await fetchProkeralaReading(product, birthData, partnerData);
        } catch (apiError) {
          console.error("Prokerala API error:", apiError);
          // Fallback to enhanced mock data if API fails
          astroData = generateMockAstroReading(product, birthData, partnerData);
        }
      } else {
        // Use enhanced mock data when API keys not available
        astroData = generateMockAstroReading(product, birthData, partnerData);
      }
      
      // Update reading with result
      await storage.updateReading(reading.id, {
        readingResult: astroData,
        status: "completed"
      });

      res.json({
        success: true,
        readingId: reading.id,
        data: astroData
      });
    } catch (err: any) {
      console.error("Astrology API error:", err);
      res.status(500).json({ error: err.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Prokerala API integration function
async function fetchProkeralaReading(product: string, birthData: any, partnerData?: any) {
  const { PROKERALA_API_KEY, PROKERALA_API_SECRET } = process.env;
  
  if (!PROKERALA_API_KEY || !PROKERALA_API_SECRET) {
    throw new Error('Prokerala API credentials not available');
  }

  const baseURL = 'https://api.prokerala.com/v2/astrology';
  const coordinates = getCoordinatesFromPlace(birthData.pob);
  const datetime = formatDateTimeForAPI(birthData.dob, birthData.tob);
  
  try {
    let response;
    
    switch (product) {
      case 'horoscope':
        const zodiacSign = getZodiacSignFromDate(birthData.dob);
        response = await axios.get(`${baseURL}/daily-prediction`, {
          params: {
            datetime,
            sign: zodiacSign,
            la: 'en'
          },
          auth: {
            username: PROKERALA_API_KEY,
            password: PROKERALA_API_SECRET
          }
        });
        break;
        
      case 'kundli':
        response = await axios.get(`${baseURL}/kundli/advanced`, {
          params: {
            ayanamsa: 1, // Lahiri ayanamsa
            coordinates,
            datetime,
            la: 'en'
          },
          auth: {
            username: PROKERALA_API_KEY,
            password: PROKERALA_API_SECRET
          }
        });
        break;
        
      case 'compatibility':
        if (!partnerData) throw new Error('Partner data required for compatibility');
        const partnerCoordinates = getCoordinatesFromPlace(partnerData.pob);
        const partnerDatetime = formatDateTimeForAPI(partnerData.dob, partnerData.tob);
        
        response = await axios.get(`${baseURL}/kundli-matching/advanced`, {
          params: {
            ayanamsa: 1,
            boy_coordinates: coordinates,
            boy_dob: datetime,
            girl_coordinates: partnerCoordinates,
            girl_dob: partnerDatetime,
            la: 'en'
          },
          auth: {
            username: PROKERALA_API_KEY,
            password: PROKERALA_API_SECRET
          }
        });
        break;
        
      case 'pastlife':
        // Prokerala doesn't have past life API, use enhanced mock
        return generateMockAstroReading(product, birthData, partnerData);
        
      default:
        throw new Error(`Unknown product: ${product}`);
    }
    
    return {
      source: 'prokerala',
      data: response.data.data || response.data,
      service: product,
      timestamp: new Date().toISOString()
    };
    
  } catch (error: any) {
    console.error('Prokerala API Error:', error.response?.data || error.message);
    throw new Error(`Prokerala API failed: ${error.message}`);
  }
}

function generateMockAstroReading(product: string, birthData: any, partnerData?: any) {
  const birthDate = new Date(birthData.dob);
  const zodiacSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const sign = getZodiacSignFromDate(birthData.dob);
  const signIndex = zodiacSigns.findIndex(s => s.toLowerCase() === sign) || 0;
  const actualSign = zodiacSigns[signIndex];
  
  // Enhanced mock data that mimics Prokerala API structure
  switch (product) {
    case "horoscope":
      return {
        source: 'mock',
        service: 'horoscope',
        data: {
          sign: actualSign,
          date: new Date().toDateString(),
          prediction: `Today brings transformative energy for ${actualSign}. The planetary alignments suggest a period of spiritual growth and material prosperity. Your intuitive powers are heightened, making this an excellent time for important decisions. Jupiter's influence brings opportunities in career and relationships.`,
          luckyNumber: Math.floor(Math.random() * 99) + 1,
          luckyColor: ["Cosmic Blue", "Mystic Purple", "Golden Yellow", "Emerald Green"][Math.floor(Math.random() * 4)],
          compatibility: zodiacSigns[Math.floor(Math.random() * 12)],
          generalPrediction: "The stars favor new beginnings and creative ventures.",
          lovePrediction: "Venus brings harmony to existing relationships and new romance for singles.",
          careerPrediction: "Professional growth and recognition are indicated.",
          healthPrediction: "Focus on mental wellbeing and spiritual practices."
        }
      };
      
    case "pastlife":
      return {
        source: 'mock',
        service: 'pastlife',
        data: {
          era: ["Ancient Egypt", "Vedic India", "Medieval Tibet", "Renaissance Florence", "Atlantis"][Math.floor(Math.random() * 5)],
          role: ["Temple Priest", "Royal Advisor", "Healing Master", "Cosmic Astronomer", "Spiritual Guide"][Math.floor(Math.random() * 5)],
          karmaLessons: "Your soul has accumulated wisdom through multiple lifetimes of service to others. In this life, focus on balancing giving with receiving, and trust in the divine timing of all events.",
          strengths: ["Ancient wisdom", "Healing abilities", "Spiritual insight", "Natural teaching gifts"],
          challenges: "Learning to use power responsibly and maintaining humility while serving others.",
          pastLifeDescription: "You lived as a respected figure who guided others through difficult times, using both practical wisdom and spiritual knowledge.",
          karmaticDebts: "Focus on forgiveness and releasing old patterns of control.",
          lifeLesson: "Your current incarnation is about mastering compassion while maintaining strong boundaries."
        }
      };
      
    case "kundli":
      return {
        source: 'mock',
        service: 'kundli',
        data: {
          ascendant: actualSign,
          moonSign: zodiacSigns[(signIndex + 2) % 12],
          sunSign: actualSign,
          birthDetails: {
            date: birthData.dob,
            time: birthData.tob,
            place: birthData.pob,
            coordinates: getCoordinatesFromPlace(birthData.pob)
          },
          houses: {
            "1st House (Ascendant)": `${actualSign} - Self, personality, physical appearance and overall life direction`,
            "2nd House": "Wealth, family values, speech patterns and material possessions",
            "7th House": "Marriage, partnerships, business relationships and public image",
            "10th House": "Career, reputation, social status and life achievements"
          },
          planetary_positions: {
            "Sun": `${actualSign} - Strong solar influence indicating natural leadership and creative expression`,
            "Moon": `${zodiacSigns[(signIndex + 2) % 12]} - Emotional nature, intuition and subconscious patterns`,
            "Mars": `${zodiacSigns[(signIndex + 4) % 12]} - Energy levels, courage and approach to challenges`,
            "Mercury": `${zodiacSigns[(signIndex + 1) % 12]} - Communication style and intellectual approach`,
            "Jupiter": `${zodiacSigns[(signIndex + 3) % 12]} - Wisdom, expansion and spiritual growth`,
            "Venus": `${zodiacSigns[(signIndex + 5) % 12]} - Love nature, artistic talents and material desires`
          },
          dasha_period: "Currently experiencing a favorable Jupiter Mahadasha period supporting career advancement and spiritual development",
          mangalDosha: false,
          recommendations: "Wear yellow sapphire for Jupiter strength. Chant Om Gam Ganapataye Namaha daily."
        }
      };
      
    case "compatibility":
      const partnerSign = partnerData ? 
        zodiacSigns[zodiacSigns.findIndex(s => s.toLowerCase() === getZodiacSignFromDate(partnerData.dob))] || zodiacSigns[0] :
        zodiacSigns[Math.floor(Math.random() * 12)];
      const score = Math.floor(Math.random() * 35) + 65; // 65-100% compatibility
      
      return {
        source: 'mock',
        service: 'compatibility',
        data: {
          yourSign: actualSign,
          partnerSign,
          compatibilityScore: score,
          overallMatch: score > 90 ? "Excellent" : score > 80 ? "Very Good" : score > 70 ? "Good" : "Moderate",
          strengths: ["Deep emotional connection", "Shared spiritual values", "Complementary personalities", "Strong physical attraction"],
          challenges: ["Different communication styles", "Need for patience during conflicts", "Balancing independence with togetherness"],
          advice: "Your cosmic connection is strong. Focus on open communication and mutual respect. Practice patience during Mercury retrograde periods, and celebrate your differences as opportunities for growth.",
          elementalMatch: "Your elemental energies create a harmonious balance supporting long-term compatibility",
          gunaMatching: {
            varna: "3/4 - Good spiritual compatibility",
            vashya: "2/2 - Excellent mutual attraction",
            tara: "3/3 - Favorable for health and prosperity",
            yoni: "4/4 - Perfect physical and emotional compatibility",
            grahaMaitri: "5/5 - Outstanding planetary friendship"
          },
          overallGuna: `${Math.floor(score * 0.36)}/36 - ${score > 85 ? "Highly recommended" : "Good match"}`
        }
      };
      
    default:
      return { 
        source: 'mock',
        error: "Unknown service type",
        service: product
      };
  }
}
