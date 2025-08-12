import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface ReadingFormProps {
  selectedService: string;
  selectedPrice: number;
  serviceName: string;
  onReadingComplete: (result: any) => void;
}

export default function ReadingForm({ selectedService, selectedPrice, serviceName, onReadingComplete }: ReadingFormProps) {
  const [formData, setFormData] = useState({
    dob: "",
    tob: "",
    pob: "",
    partnerDob: "",
    partnerTob: "",
    partnerPob: ""
  });
  
  const { toast } = useToast();

  const createOrderMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/create-order", { amount });
      return res.json();
    }
  });

  const fetchReadingMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/astro", data);
      return res.json();
    },
    onSuccess: (result) => {
      onReadingComplete(result);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to fetch astrology reading. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.dob || !formData.tob || !formData.pob) {
      toast({
        title: "Missing Information",
        description: "Please fill in all birth details.",
        variant: "destructive"
      });
      return;
    }

    if (selectedService === "compatibility" && (!formData.partnerDob || !formData.partnerTob || !formData.partnerPob)) {
      toast({
        title: "Missing Partner Information",
        description: "Please fill in all partner birth details.",
        variant: "destructive"
      });
      return;
    }

    try {
      if (selectedPrice === 0) {
        // Free service - direct API call
        await fetchReadingMutation.mutateAsync({
          product: selectedService,
          dob: formData.dob,
          tob: formData.tob,
          pob: formData.pob,
          partnerDob: formData.partnerDob || undefined,
          partnerTob: formData.partnerTob || undefined,
          partnerPob: formData.partnerPob || undefined
        });
      } else {
        // Paid service - initiate payment
        const order = await createOrderMutation.mutateAsync(selectedPrice);
        
        // Load Razorpay script if not already loaded
        if (!window.Razorpay) {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.async = true;
          document.body.appendChild(script);
          
          // Wait for script to load
          await new Promise((resolve) => {
            script.onload = resolve;
          });
        }
        
        const options = {
          key: order.razorpay_key,
          amount: order.amount,
          currency: order.currency,
          name: 'WitchCard.Shop',
          description: `${serviceName} Reading`,
          order_id: order.id,
          handler: async function (response: any) {
            toast({
              title: "Payment Successful",
              description: "Generating your cosmic reading..."
            });
            
            await fetchReadingMutation.mutateAsync({
              product: selectedService,
              dob: formData.dob,
              tob: formData.tob,
              pob: formData.pob,
              partnerDob: formData.partnerDob || undefined,
              partnerTob: formData.partnerTob || undefined,
              partnerPob: formData.partnerPob || undefined,
              paymentId: response.razorpay_payment_id
            });
          },
          prefill: {
            name: 'Cosmic Seeker',
            email: '',
            contact: ''
          },
          theme: {
            color: '#9945FF'
          },
          modal: {
            ondismiss: function() {
              toast({
                title: "Payment Cancelled",
                description: "Payment was cancelled. Please try again to get your reading.",
                variant: "destructive"
              });
            }
          }
        };
        
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const isLoading = createOrderMutation.isPending || fetchReadingMutation.isPending;

  return (
    <section className="mb-16">
      <div className="max-w-2xl mx-auto glass-effect rounded-3xl p-8 neon-border">
        <h3 className="text-2xl font-orbitron text-center mb-8 gradient-text">Enter Your Birth Details</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Selected Service Display */}
          <Card className="bg-black/80 border-neon-cyan/50 shadow-lg shadow-neon-cyan/20">
            <CardContent className="text-center p-6">
              <p className="text-neon-cyan mb-3 font-medium">Selected Service:</p>
              <p className="text-2xl font-bold text-white mb-2">{serviceName}</p>
              <p className="text-xl font-bold text-electric-pink">
                {selectedPrice === 0 ? 'FREE' : `₹${selectedPrice}`}
              </p>
            </CardContent>
          </Card>

          {/* Date of Birth */}
          <div>
            <Label htmlFor="dob" className="cosmic-label">Date of Birth</Label>
            <Input
              id="dob"
              type="date"
              value={formData.dob}
              onChange={(e) => handleInputChange('dob', e.target.value)}
              className="cosmic-input"
              required
            />
          </div>

          {/* Time of Birth */}
          <div>
            <Label htmlFor="tob" className="cosmic-label">Time of Birth</Label>
            <Input
              id="tob"
              type="time"
              value={formData.tob}
              onChange={(e) => handleInputChange('tob', e.target.value)}
              className="cosmic-input"
              required
            />
          </div>

          {/* Place of Birth */}
          <div>
            <Label htmlFor="pob" className="cosmic-label">Place of Birth</Label>
            <Input
              id="pob"
              type="text"
              placeholder="e.g., Mumbai, India"
              value={formData.pob}
              onChange={(e) => handleInputChange('pob', e.target.value)}
              className="cosmic-input"
              required
            />
          </div>

          {/* Partner Details (for compatibility) */}
          {selectedService === "compatibility" && (
            <Card className="bg-black/80 border-electric-pink/50 shadow-lg shadow-electric-pink/20">
              <CardContent className="space-y-4 p-6">
                <h4 className="text-xl font-bold text-electric-pink mb-4">Partner's Birth Details</h4>
                
                <div>
                  <Label htmlFor="partner-dob" className="cosmic-label">Partner's Date of Birth</Label>
                  <Input
                    id="partner-dob"
                    type="date"
                    value={formData.partnerDob}
                    onChange={(e) => handleInputChange('partnerDob', e.target.value)}
                    className="cosmic-input"
                  />
                </div>

                <div>
                  <Label htmlFor="partner-tob" className="cosmic-label">Partner's Time of Birth</Label>
                  <Input
                    id="partner-tob"
                    type="time"
                    value={formData.partnerTob}
                    onChange={(e) => handleInputChange('partnerTob', e.target.value)}
                    className="cosmic-input"
                  />
                </div>

                <div>
                  <Label htmlFor="partner-pob" className="cosmic-label">Partner's Place of Birth</Label>
                  <Input
                    id="partner-pob"
                    type="text"
                    placeholder="e.g., Delhi, India"
                    value={formData.partnerPob}
                    onChange={(e) => handleInputChange('partnerPob', e.target.value)}
                    className="cosmic-input"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-neon-purple to-neon-cyan text-white py-4 px-6 rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-neon-purple/50 transition-all duration-300 animate-glow"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              selectedPrice === 0 ? 'Get Free Reading' : `Pay ₹${selectedPrice} & Get Reading`
            )}
          </Button>
        </form>
      </div>
    </section>
  );
}
