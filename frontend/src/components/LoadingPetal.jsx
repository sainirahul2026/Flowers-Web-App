import React from 'react';
import { motion } from 'framer-motion';
import { Flower2 } from 'lucide-react';

const LoadingPetal = ({ label = 'Arranging fresh blooms...' }) => (
  <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
    <motion.div
      animate={{ rotate: 360, scale: [1, 1.08, 1] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      className="w-14 h-14 rounded-full bg-blush-100 border border-blush-300 flex items-center justify-center text-rosegold-600 shadow-soft"
    >
      <Flower2 className="w-7 h-7" />
    </motion.div>
    <p className="mt-4 font-serif text-xl text-espresso-900 italic">{label}</p>
  </div>
);

export default LoadingPetal;
