export const formatPrice = (amount = 0) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const DELIVERY_SLOTS = [
  '08:00 AM - 11:00 AM (Morning Dew)',
  '11:00 AM - 02:00 PM (Midday Bloom)',
  '02:00 PM - 06:00 PM (Afternoon Grace)',
  '06:00 PM - 09:00 PM (Evening Romance)',
  '11:00 PM - 12:00 AM (Midnight Surprise)',
];

export const ORDER_STATUS_META = {
  pending: { label: 'Pending', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  confirmed: { label: 'Confirmed', color: 'bg-sage-50 text-sage-700 border-sage-300' },
  crafting: { label: 'Crafting in Atelier', color: 'bg-blush-50 text-rosegold-600 border-blush-300' },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-sky-50 text-sky-800 border-sky-200' },
  delivered: { label: 'Delivered', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Cancelled', color: 'bg-rose-50 text-rose-800 border-rose-200' },
};
