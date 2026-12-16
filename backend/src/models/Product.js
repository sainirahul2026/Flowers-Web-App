import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [140, 'Product name cannot exceed 140 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [260, 'Short description cannot exceed 260 characters'],
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be non-negative'],
    },
    compareAtPrice: {
      type: Number,
      min: [0, 'Compare-at price must be non-negative'],
      default: null,
    },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    ],
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 20,
    },
    occasions: [{ type: String, trim: true }],
    flowerTypes: [{ type: String, trim: true }],
    colors: [{ type: String, trim: true }],
    stemCount: { type: String, trim: true, default: '' },
    dimensions: { type: String, trim: true, default: '' },
    careInstructions: {
      type: String,
      trim: true,
      default: 'Trim stems diagonally under cool water and refresh vase water every 48 hours.',
    },
    sameDayDelivery: {
      type: Boolean,
      default: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isCustomizable: {
      type: Boolean,
      default: false,
    },
    ratingAverage: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', shortDescription: 'text', description: 'text', occasions: 'text', flowerTypes: 'text' });
productSchema.index({ category: 1, price: 1, isActive: 1 });
productSchema.index({ isBestSeller: 1, isTrending: 1, isFeatured: 1 });

export default mongoose.model('Product', productSchema);
