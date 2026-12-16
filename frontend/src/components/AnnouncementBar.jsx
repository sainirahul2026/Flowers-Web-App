import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const MESSAGES = [
  'Complimentary chilled courier delivery on orders above ₹1,999',
  'Use code BLOOM15 for 15% off signature hand-tied bouquets',
  'Handcrafted Wedding Varmalas & Bridal Floral Jewellery — Book Custom Dates',
  'Same-day & Midnight Celebration Delivery available across metro cities',
];

const AnnouncementBar = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-espresso-900 text-cream-100 text-xs py-2 px-4">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center tracking-wide">
        <Sparkles className="w-3.5 h-3.5 text-blush-300 shrink-0" />
        <p className="font-normal transition-opacity duration-500">{MESSAGES[index]}</p>
      </div>
    </div>
  );
};

export default AnnouncementBar;
