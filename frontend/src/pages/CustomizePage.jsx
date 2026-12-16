import React, { useEffect, useState } from 'react';
import BouquetBuilder from '../components/BouquetBuilder';
import api from '../api/client';

const CustomizePage = () => {
  const [customizableProduct, setCustomizableProduct] = useState(null);

  useEffect(() => {
    api
      .get('/products', { params: { customizable: 'true', limit: 1 } })
      .then(({ data }) => setCustomizableProduct(data.products?.[0] || null))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
          Made-to-Order Floral Artistry
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-espresso-900 mt-1">
          The Custom Floral Studio
        </h1>
        <p className="text-sm text-espresso-600 mt-2">
          Design a custom bouquet, outfit-matched Wedding Varmala, or festive floral installation with our master florists.
        </p>
      </div>

      <BouquetBuilder customizableProduct={customizableProduct} />
    </div>
  );
};

export default CustomizePage;
