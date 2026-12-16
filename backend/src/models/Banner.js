import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Banner title is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    eyebrow: {
      type: String,
      trim: true,
      default: 'ATELIER FLORAL COLLECTION',
    },
    ctaText: {
      type: String,
      trim: true,
      default: 'Explore Collection',
    },
    ctaLink: {
      type: String,
      trim: true,
      default: '/shop',
    },
    image: {
      type: String,
      required: [true, 'Banner image is required'],
    },
    placement: {
      type: String,
      enum: ['hero', 'offer', 'bridal', 'varmala'],
      default: 'hero',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

bannerSchema.index({ placement: 1, isActive: 1, displayOrder: 1 });

export default mongoose.model('Banner', bannerSchema);
