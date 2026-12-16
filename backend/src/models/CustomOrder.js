import mongoose from 'mongoose';

const customOrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    customerPhone: { type: String, required: true, trim: true },
    arrangementType: {
      type: String,
      enum: ['Custom Bouquet', 'Wedding Varmala', 'Bridal Garland & Jewellery', 'Event & Festival Decor'],
      default: 'Custom Bouquet',
    },
    selectedFlowers: [{ type: String, trim: true }],
    colorPalette: { type: String, trim: true, default: 'Blush & Cream' },
    wrappingStyle: { type: String, trim: true, default: 'French Linen & Silk Ribbon' },
    size: {
      type: String,
      enum: ['Petite', 'Classic', 'Grand Luxe', 'Royal Bespoke'],
      default: 'Classic',
    },
    occasion: { type: String, trim: true, default: 'Celebration' },
    eventDate: { type: Date, required: true },
    budget: { type: Number, default: 2500 },
    estimatedPrice: { type: Number, default: 2500 },
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['requested', 'quoted', 'approved', 'in_progress', 'completed', 'cancelled'],
      default: 'requested',
    },
  },
  { timestamps: true }
);

customOrderSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('CustomOrder', customOrderSchema);
