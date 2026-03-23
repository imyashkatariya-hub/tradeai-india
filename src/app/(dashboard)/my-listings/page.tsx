'use client';

import { useState, useEffect } from 'react';
import { Plus, Filter, Search, MapPin, Package, CheckCircle, X, MessageCircle, Shield } from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import ContactModal from '@/components/ContactModal';

interface Listing {
  id: string;
  user_id: string;
  user_name: string;
  company: string;
  type: string;
  product: string;
  hs_code: string;
  quantity: string;
  price: string;
  currency: string;
  country: string;
  description: string;
  kyc_status: string;
  created_at: string;
}

const kycBadgeMap: Record<string, { label: string; color: string }> = {
  NONE: { label: 'Unverified', color: 'text-gray-400 bg-gray-50' },
  BASIC: { label: 'Basic', color: 'text-blue-light bg-blue-brand/10' },
  BUSINESS: { label: 'Verified', color: 'text-green-light bg-green-brand/10' },
  PREMIUM: { label: 'Trusted', color: 'text-gold bg-gold/10' },
  ELITE: { label: 'Elite', color: 'text-saffron bg-saffron/10' },
};

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [filter, setFilter] = useState({ type: '', search: '' });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [contactListing, setContactListing] = useState<Listing | null>(null);
  const [newListing, setNewListing] = useState({
    type: 'SELL', product: '', hsCode: '', quantity: '', price: '', currency: 'USD', country: '', description: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchListings();
  }, [filter.type]);

  const fetchListings = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter.type) params.set('type', filter.type);
    const res = await fetch(`/api/marketplace?${params}`);
    const data = await res.json();
    setListings(data.listings || []);
    setLoading(false);
  };

  const createListing = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/marketplace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newListing),
    });
    if (res.ok) {
      toast.success('Listing created!');
      setShowCreateModal(false);
      setNewListing({ type: 'SELL', product: '', hsCode: '', quantity: '', price: '', currency: 'USD', country: '', description: '' });
      fetchListings();
    } else {
      toast.error('Failed to create listing');
    }
  };

  const filteredListings = listings.filter(l =>
    !filter.search || l.product.toLowerCase().includes(filter.search.toLowerCase()) || l.country.toLowerCase().includes(filter.search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Image src="/icons/3d/my-listings.png" alt="My Listings" width={36} height={36} className="object-contain" />
          <div>
            <h1 className="font-heading font-bold text-2xl text-text-primary">Marketplace</h1>
            <p className="text-text-secondary text-sm">Browse verified buyers and sellers</p>
          </div>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="bg-saffron hover:bg-saffron-light text-white px-5 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all">
          <Plus size={16} /> Post Listing
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            placeholder="Search products, countries..."
            className="w-full bg-white border border-border-light rounded-xl pl-10 pr-4 py-2.5 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {['', 'BUY', 'SELL'].map(t => (
            <button
              key={t}
              onClick={() => setFilter({ ...filter, type: t })}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                filter.type === t ? 'bg-saffron/10 text-saffron border border-saffron/20' : 'bg-gray-50 text-text-secondary border border-border-light hover:bg-gray-100'
              }`}
            >
              <Filter size={14} className="inline mr-1.5" />
              {t || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Listings */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-2 border-saffron/30 border-t-saffron rounded-full animate-spin" />
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="text-center py-20">
          <Image src="/icons/3d/listings-empty.png" alt="No listings" width={64} height={64} className="object-contain mx-auto mb-4" />
          <h3 className="font-heading font-bold text-lg text-text-primary mb-2">No listings yet</h3>
          <p className="text-text-secondary text-sm mb-6">Be the first to post a listing!</p>
          <button onClick={() => setShowCreateModal(true)} className="bg-saffron hover:bg-saffron-light text-white px-6 py-2.5 rounded-xl font-semibold text-sm">
            Post Your First Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((listing) => {
            const badge = kycBadgeMap[listing.kyc_status] || kycBadgeMap.NONE;
            const isVerified = listing.kyc_status === 'BUSINESS' || listing.kyc_status === 'PREMIUM' || listing.kyc_status === 'ELITE';
            return (
              <div key={listing.id} className="bg-white border border-border-light rounded-2xl p-5 hover:bg-gray-50 transition-all shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                    listing.type === 'BUY' ? 'bg-blue-brand/10 text-blue-light' : 'bg-green-brand/10 text-green-light'
                  }`}>
                    {listing.type === 'BUY' ? 'Buyer' : 'Seller'}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${badge.color}`}>
                    {isVerified && <Shield size={10} />}
                    {badge.label}
                  </span>
                </div>

                <h3 className="font-heading font-bold text-text-primary mb-1">{listing.product}</h3>
                <p className="text-text-secondary text-xs mb-3 line-clamp-2">{listing.description}</p>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <MapPin size={12} /> {listing.country}
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Package size={12} /> Qty: {listing.quantity}
                  </div>
                  {listing.price && (
                    <div className="flex items-center gap-2 text-text-secondary">
                      <CheckCircle size={12} /> {listing.currency} {listing.price}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-border-light flex items-center justify-between">
                  <div>
                    <p className="text-text-primary text-xs font-medium">{listing.company || listing.user_name}</p>
                  </div>
                  <button
                    onClick={() => setContactListing(listing)}
                    className="text-xs bg-saffron/10 text-saffron px-3 py-1.5 rounded-lg hover:bg-saffron/20 transition-colors font-medium flex items-center gap-1.5"
                  >
                    <MessageCircle size={12} /> Contact
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Contact Modal */}
      {contactListing && (
        <ContactModal
          isOpen={!!contactListing}
          onClose={() => setContactListing(null)}
          receiver={{
            id: contactListing.user_id,
            name: contactListing.user_name,
            company: contactListing.company,
            kycStatus: contactListing.kyc_status,
            country: contactListing.country,
          }}
          listing={{
            id: contactListing.id,
            product: contactListing.product,
            type: contactListing.type,
          }}
        />
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowCreateModal(false)} />
          <div className="relative bg-white border border-border-light rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading font-bold text-xl text-text-primary">Post a Listing</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-text-secondary hover:text-teal"><X size={20} /></button>
            </div>

            <form onSubmit={createListing} className="space-y-4">
              <div>
                <label className="text-text-primary text-sm font-medium block mb-1.5">Type</label>
                <select value={newListing.type} onChange={e => setNewListing({...newListing, type: e.target.value})}
                  className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-blue-brand/50">
                  <option value="SELL">I am selling (Exporter)</option>
                  <option value="BUY">I want to buy (Importer)</option>
                </select>
              </div>
              <div>
                <label className="text-text-primary text-sm font-medium block mb-1.5">Product</label>
                <input value={newListing.product} onChange={e => setNewListing({...newListing, product: e.target.value})}
                  className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50"
                  placeholder="e.g., Basmati Rice, Cotton Garments" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">Quantity</label>
                  <input value={newListing.quantity} onChange={e => setNewListing({...newListing, quantity: e.target.value})}
                    className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50"
                    placeholder="e.g., 10 MT" required />
                </div>
                <div>
                  <label className="text-text-primary text-sm font-medium block mb-1.5">Price</label>
                  <input value={newListing.price} onChange={e => setNewListing({...newListing, price: e.target.value})}
                    className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50"
                    placeholder="e.g., 1200" />
                </div>
              </div>
              <div>
                <label className="text-text-primary text-sm font-medium block mb-1.5">Country</label>
                <input value={newListing.country} onChange={e => setNewListing({...newListing, country: e.target.value})}
                  className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50"
                  placeholder="e.g., India, UAE, USA" required />
              </div>
              <div>
                <label className="text-text-primary text-sm font-medium block mb-1.5">Description</label>
                <textarea value={newListing.description} onChange={e => setNewListing({...newListing, description: e.target.value})}
                  className="w-full bg-white border border-border-light rounded-xl px-4 py-3 text-text-primary placeholder:text-gray-400 focus:outline-none focus:border-blue-brand/50 min-h-[80px]"
                  placeholder="Describe your product, quality, specifications..." required />
              </div>
              <button type="submit" className="w-full bg-saffron hover:bg-saffron-light text-white py-3 rounded-xl font-semibold transition-all">
                Post Listing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
