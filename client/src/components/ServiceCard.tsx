interface ServiceCardProps {
  service: {
    id: string;
    title: string;
    icon: string;
    description: string;
    price: number;
    gradient: string;
  };
  isSelected: boolean;
  onSelect: () => void;
}

import { getServiceImage } from '@/assets/images';

export default function ServiceCard({ service, isSelected, onSelect }: ServiceCardProps) {
  return (
    <div
      className={`glass-effect rounded-2xl p-6 hover:neon-border transition-all duration-300 cursor-pointer ${
        isSelected ? 'neon-border' : ''
      }`}
      onClick={onSelect}
    >
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <img 
            src={getServiceImage(service.id)} 
            alt={service.title}
            className="w-16 h-16 object-contain opacity-90 filter drop-shadow-lg"
          />
        </div>
        <h3 className="text-xl font-semibold mb-3 text-neon-cyan">{service.title}</h3>
        <p className="text-gray-300 mb-4 text-sm">{service.description}</p>
        <div className="text-2xl font-bold text-neon-cyan mb-2">
          {service.price === 0 ? 'FREE' : `₹${service.price}`}
        </div>
        <div className={`w-full bg-gradient-to-r ${service.gradient} text-white py-2 px-4 rounded-lg font-medium`}>
          Select
        </div>
      </div>
    </div>
  );
}
