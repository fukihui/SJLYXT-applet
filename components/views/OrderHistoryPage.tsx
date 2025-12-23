
import React from 'react';
import { Order } from '../../types';
import { ArrowLeft, Receipt } from 'lucide-react';

interface OrderHistoryPageProps {
  orders: Order[];
  onBack: () => void;
}

const OrderStatusBadge: React.FC<{ status: Order['status'] }> = ({ status }) => {
  let colorClasses = '';
  switch (status) {
    case '已完成':
      colorClasses = 'bg-green-100 text-green-800';
      break;
    case '待支付':
      colorClasses = 'bg-yellow-100 text-yellow-800';
      break;
    case '已取消':
      colorClasses = 'bg-gray-100 text-gray-800';
      break;
  }
  return <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${colorClasses}`}>{status}</span>;
};

const OrderHistoryPage: React.FC<OrderHistoryPageProps> = ({ orders, onBack }) => {
  return (
    <div className="bg-[var(--color-background)] min-h-full flex flex-col">
      <header className="sticky top-0 bg-white/80 backdrop-blur-sm z-10 flex items-center p-4 border-b border-gray-200/80">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800 mx-auto">订单记录</h1>
        <div className="w-8"></div>
      </header>

      <main className="flex-1 p-4">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center text-gray-500 pt-24">
            <Receipt size={48} className="mb-4 opacity-50 text-gray-400" />
            <p className="font-semibold text-gray-600">暂无订单记录</p>
            <p className="text-sm mt-1">您购买的订阅或模版将在这里显示。</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start">
                  <h2 className="font-semibold text-gray-800 pr-4 text-base">{order.title}</h2>
                  <p className="font-bold text-gray-900 whitespace-nowrap text-lg">{order.amount}</p>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500">
                  <span>{order.date}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default OrderHistoryPage;
