
import React, { useEffect, useState } from 'react';
import { Order } from '../../../types';
import { DataService } from '../../../services/dataService';
import { Search } from 'lucide-react';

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
  return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colorClasses}`}>{status}</span>;
};

const OrderManagementPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('所有状态');

    useEffect(() => {
        const loadOrders = async () => {
            setLoading(true);
            const data = await DataService.getOrders();
            setOrders(data);
            setLoading(false);
        };
        loadOrders();
    }, []);

    const filteredOrders = orders.filter(order => {
        const matchesSearch = 
            (order.userId && order.userId.includes(searchQuery)) || 
            (order.userPhone && order.userPhone.includes(searchQuery)) || 
            order.id.includes(searchQuery);
        
        const matchesStatus = filterStatus === '所有状态' || order.status === filterStatus;
        
        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">订单管理</h1>
            
            <div className="bg-white p-6 rounded-lg shadow">
                 <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div className="relative w-full md:w-96">
                        <input 
                            type="text" 
                            placeholder="搜索订单号 / 用户ID / 手机号" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>

                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        <option>所有状态</option>
                        <option>已完成</option>
                        <option>待支付</option>
                        <option>已取消</option>
                    </select>
                </div>

                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-3">订单号</th>
                            <th className="px-6 py-3">用户信息</th>
                            <th className="px-6 py-3">项目</th>
                            <th className="px-6 py-3">金额</th>
                            <th className="px-6 py-3">日期</th>
                            <th className="px-6 py-3">状态</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={6} className="text-center py-4">加载中...</td></tr>
                        ) : filteredOrders.length === 0 ? (
                            <tr><td colSpan={6} className="text-center py-8 text-gray-400">未找到匹配的订单</td></tr>
                        ) : filteredOrders.map(order => (
                            <tr key={order.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4 font-mono text-gray-700">{order.id}</td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col">
                                        <span className="text-xs text-gray-500">ID: {order.userId}</span>
                                        <span className="text-xs text-gray-500">{order.userPhone || '-'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-medium text-gray-900">{order.title}</td>
                                <td className="px-6 py-4 font-semibold">{order.amount}</td>
                                <td className="px-6 py-4">{order.date}</td>
                                <td className="px-6 py-4">
                                    <OrderStatusBadge status={order.status} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default OrderManagementPage;
