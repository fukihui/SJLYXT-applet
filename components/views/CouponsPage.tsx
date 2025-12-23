import React, { useState } from 'react';
// FIX: Imported the 'Coupon' type to resolve the module export error.
import { Coupon } from '../../types';
import { ArrowLeft, Tag } from 'lucide-react';

interface CouponsPageProps {
  coupons: Coupon[];
  onBack: () => void;
  onUse: () => void;
}

const CouponCard: React.FC<{ coupon: Coupon; onUse: () => void }> = ({ coupon, onUse }) => {
    const isUnused = coupon.status === 'unused';
    const bgColor = isUnused ? 'bg-white' : 'bg-gray-100';
    const textColor = isUnused ? 'text-gray-800' : 'text-gray-400';
    const highlightColor = isUnused ? 'text-red-500' : 'text-gray-400';
    const borderColor = isUnused ? 'border-red-100' : 'border-gray-200';

    return (
        <div className={`relative flex items-stretch rounded-xl overflow-hidden shadow-sm border ${borderColor} ${bgColor} mb-4 transition-transform hover:scale-[1.01]`}>
             {/* Left side: Value */}
             <div className={`w-28 flex flex-col items-center justify-center p-4 border-r border-dashed ${borderColor} ${isUnused ? 'bg-red-50' : 'bg-gray-200'}`}>
                <div className={`text-2xl font-bold ${highlightColor}`}>
                    {coupon.type === 'fixed' ? (
                        <>
                            <span className="text-base font-normal">¥</span>{coupon.value}
                        </>
                    ) : (
                        <>
                            {coupon.value}<span className="text-base font-normal">折</span>
                        </>
                    )}
                </div>
                <div className={`text-xs mt-1 ${isUnused ? 'text-red-400' : 'text-gray-400'}`}>
                    {coupon.type === 'fixed' ? '立减券' : '折扣券'}
                </div>
             </div>

             {/* Right side: Info */}
             <div className="flex-1 p-4 flex flex-col justify-between relative">
                 <div>
                     <h3 className={`font-bold text-base ${textColor}`}>{coupon.title}</h3>
                     <p className={`text-xs mt-1 ${isUnused ? 'text-gray-500' : 'text-gray-400'}`}>{coupon.description}</p>
                 </div>
                 <div className="flex justify-between items-end mt-3">
                     <span className="text-xs text-gray-400">有效期至: {coupon.expiryDate}</span>
                     {isUnused && (
                         <button 
                            onClick={(e) => { e.stopPropagation(); onUse(); }}
                            className="px-3 py-1 rounded-full bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors shadow-sm"
                         >
                             去使用
                         </button>
                     )}
                 </div>
                 
                 <div className="absolute -top-2 -left-2 w-4 h-4 bg-[var(--color-background)] rounded-full"></div>
                 <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-[var(--color-background)] rounded-full"></div>
             </div>
             
             {!isUnused && (
                <div className="absolute right-4 top-2 border-2 border-gray-300 text-gray-300 rounded-full px-2 py-1 transform rotate-12 text-xs font-bold uppercase tracking-widest">
                    {coupon.status === 'expired' ? '已失效' : '已使用'}
                </div>
             )}
        </div>
    );
};

const CouponsPage: React.FC<CouponsPageProps> = ({ coupons, onBack, onUse }) => {
  const [activeTab, setActiveTab] = useState<'unused' | 'invalid'>('unused');

  const unusedCoupons = coupons.filter(c => c.status === 'unused');
  const invalidCoupons = coupons.filter(c => c.status !== 'unused');

  const displayedCoupons = activeTab === 'unused' ? unusedCoupons : invalidCoupons;

  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">我的优惠券</h1>
        <div className="w-8"></div>
      </header>

      <div className="bg-white px-4 border-b border-gray-100 flex">
          <button 
            className={`flex-1 py-3 text-sm font-medium relative ${activeTab === 'unused' ? 'text-[var(--color-primary)]' : 'text-gray-500'}`}
            onClick={() => setActiveTab('unused')}
          >
              未使用 ({unusedCoupons.length})
              {activeTab === 'unused' && <div className="absolute bottom-0 left-1/2 -translate-y-1/2 w-8 h-0.5 bg-[var(--color-primary)] rounded-full"></div>}
          </button>
          <button 
            className={`flex-1 py-3 text-sm font-medium relative ${activeTab === 'invalid' ? 'text-[var(--color-primary)]' : 'text-gray-500'}`}
            onClick={() => setActiveTab('invalid')}
          >
              已失效 ({invalidCoupons.length})
              {activeTab === 'invalid' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-[var(--color-primary)] rounded-full"></div>}
          </button>
      </div>

      <main className="flex-1 p-4">
        {displayedCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-gray-500 pt-24">
            <Tag size={48} className="mb-4 opacity-30 text-gray-400" />
            <p className="font-semibold text-gray-500">
                {activeTab === 'unused' ? '暂无可用优惠券' : '暂无失效优惠券'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedCoupons.map(coupon => (
              <CouponCard key={coupon.id} coupon={coupon} onUse={onUse} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default CouponsPage;