import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import Logo from './Logo';

const Footer = () => {
  return (
    <footer className="bg-espresso-900 text-cream-100 pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Trust pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-12 border-b border-cream-100/10">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-cream-100/10 flex items-center justify-center text-blush-300 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-medium">Morning-Cut Freshness</h4>
              <p className="text-xs text-cream-100/70 mt-1">
                Harvested at dawn and hydrated in chilled floral chambers for 7+ day vase life.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-cream-100/10 flex items-center justify-center text-blush-300 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-medium">Same-Day &amp; Midnight Delivery</h4>
              <p className="text-xs text-cream-100/70 mt-1">
                Scheduled 3-hour delivery windows including midnight celebration surprises.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-full bg-cream-100/10 flex items-center justify-center text-blush-300 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif text-lg font-medium">Artisanal Craft Guarantee</h4>
              <p className="text-xs text-cream-100/70 mt-1">
                Every bouquet, Wedding Varmala, and bridal floral piece is hand-finished to order.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-12">
          <div className="space-y-4">
            <Logo light />
            <p className="text-xs text-cream-100/75 leading-relaxed max-w-xs">
              Bloom &amp; Bliss is a luxury botanical atelier crafting couture bouquets, heirloom wedding varmalas,
              and bespoke floral installations.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#instagram-gallery"
                className="w-9 h-9 rounded-full border border-cream-100/20 flex items-center justify-center hover:bg-rosegold-500 hover:border-rosegold-500 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="mailto:concierge@bloomandbliss.com"
                className="w-9 h-9 rounded-full border border-cream-100/20 flex items-center justify-center hover:bg-rosegold-500 hover:border-rosegold-500 transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-4 text-blush-200">Collections</h4>
            <ul className="space-y-2.5 text-xs text-cream-100/75">
              <li><Link to="/shop?category=fresh-flowers" className="hover:text-blush-200">Fresh Flowers</Link></li>
              <li><Link to="/shop?category=rose-flowers" className="hover:text-blush-200">Rose Flowers</Link></li>
              <li><Link to="/shop?category=flower-bouquets" className="hover:text-blush-200">Signature Bouquets</Link></li>
              <li><Link to="/shop?category=wedding-varmala" className="hover:text-blush-200">Wedding Varmala</Link></li>
              <li><Link to="/shop?category=wedding-flower-jewellery" className="hover:text-blush-200">Bridal Floral Jewellery</Link></li>
              <li><Link to="/shop?category=festival-decorations" className="hover:text-blush-200">Festival Decorations</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-4 text-blush-200">Client Care</h4>
            <ul className="space-y-2.5 text-xs text-cream-100/75">
              <li><Link to="/customize" className="hover:text-blush-200">Customize a Bouquet</Link></li>
              <li><Link to="/orders" className="hover:text-blush-200">Track Your Order</Link></li>
              <li><Link to="/wishlist" className="hover:text-blush-200">Saved Wishlist</Link></li>
              <li><Link to="/account" className="hover:text-blush-200">My Account</Link></li>
              <li><Link to="/cart" className="hover:text-blush-200">Shopping Bag</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-medium mb-4 text-blush-200">Atelier Concierge</h4>
            <ul className="space-y-3 text-xs text-cream-100/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blush-300 shrink-0 mt-0.5" />
                <span>18 Pali Hill Floral Terrace, Bandra West, Mumbai 400050</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blush-300 shrink-0" />
                <span>+91 98201 44550 (7 AM – 11 PM)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blush-300 shrink-0" />
                <span>concierge@bloomandbliss.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-cream-100/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-cream-100/60">
          <p>&copy; {new Date().getFullYear()} Bloom &amp; Bliss Floral Atelier. All rights reserved.</p>
          <p>Handcrafted with fresh blooms, sustainable wraps &amp; luxury care.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
