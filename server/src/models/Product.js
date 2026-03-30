import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: '' },
    priceInCents: { type: Number, required: true, min: 0 },
    imageUrl: { type: String, default: '' },
    stripePriceId: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
