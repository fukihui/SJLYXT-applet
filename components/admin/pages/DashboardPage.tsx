import React, { useEffect, useState } from 'react';
import StatCard from '../ui/StatCard';
import { Users, DollarSign, Receipt, TrendingUp, Activity, Calendar, FileText, CreditCard } from 'lucide-react';
import { DataService } from '../../../services/dataService';

// Simple SVG Line Chart Component
const SimpleLineChart = ({ data, labels, color = '#166534' }: { data: number[], labels: string[], color?: string }) => {
  const height = 250;
  const width = 1000; 
  const padding = 40;
  
  if (!data || data.length === 0) return null;

  const max = Math.max(...data) * 1.1; // Add 10% headroom
  const min = 0;

  // Helper to map data value to Y coordinate
  const getY = (val: number) => height - padding - ((val - min) / (max - min)) * (height - padding * 2);
  
  // Helper to map index to X coordinate
  // Fix: Prevent divide by zero if data.length is 1
  const denominator = data.length > 1 ? data.length - 1 : 1;
  const getX = (index: number) => padding + (index / denominator) * (width - padding * 2);

  const points = data.map((val, index) => `${getX(index)},${getY(val)}`).join(' ');

  return (
    <div className="w-full h-64 overflow-hidden select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
         {/* Grid lines */}
         {[0, 0.25, 0.5, 0.75, 1].map(p => {
            const y = height - padding - p * (height - padding * 2);
            return (
                <g key={p}>
                    <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#f3f4f6" strokeWidth="1" />
                    <text x={padding - 10} y={y + 4} textAnchor="end" fontSize="10" fill="#9ca3af">
                        {Math.round(min + p * (max - min))}
                    </text>
                </g>
            );
         })}
         
         {/* Line */}
         <polyline 
            fill="none" 
            stroke={color} 
            strokeWidth="3" 
            points={points} 
            strokeLinecap="round"
            strokeLinejoin="round"
            className="drop-shadow-sm"
         />
         
         {/* Area fill (optional, subtle) */}
         <polygon 
            fill={color} 
            fillOpacity="0.05" 
            points={`${getX(0)},${height-padding} ${points} ${getX(data.length-1)},${height-padding}`} 
         />
         
         {/* Data Points */}
         {data.map((val, index) => (
             <g key={index} className="group">
                 <circle cx={getX(index)} cy={getY(val)} r="4" fill="white" stroke={color} strokeWidth="2" className="transition-all duration-300 group-hover:r-6" />
                 {/* Tooltip-like value on hover */}
                 <text 
                    x={getX(index)} 
                    y={getY(val) - 12} 
                    textAnchor="middle" 
                    fontSize="12" 
                    fontWeight="bold"
                    fill={color}
                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                 >
                     {val}
                 </text>
             </g>
         ))}
         
         {/* X Axis Labels */}
         {labels.map((label, index) => (
             <text 
                key={index} 
                x={getX(index)} 
                y={height - 10} 
                textAnchor="middle" 
                fontSize="12" 
                fill="#6b7280"
             >
                 {label}
             </text>
         ))}
      </svg>
    </div>
  );
};

const DashboardPage: React.FC = () => {
    // State for all metrics
    const [userStats, setUserStats] = useState({ total: 0, daily: 0, weekly: 0, monthly: 0 });
    const [revStats, setRevStats] = useState({ total: 0, daily: 0, weekly: 0, monthly: 0 });
    const [orderStats, setOrderStats] = useState({ total: 0, daily: 0, weekly: 0, monthly: 0 });
    const [chartData, setChartData] = useState<{values: number[], labels: string[]}>({ values: [], labels: [] });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadDashboardData = async () => {
            setIsLoading(true);
            try {
                // 1. Calculate Real Totals
                const users = await DataService.getUsers();
                const orders = await DataService.getOrders();
                
                const totalUsers = users.length;
                const totalOrders = orders.length;
                
                // Parse revenue from orders (format "¥499.00")
                const totalRevenue = orders.reduce((sum, order) => {
                    if (order.status === '已完成') {
                        const amount = parseFloat(order.amount.replace(/[¥,]/g, ''));
                        return sum + (isNaN(amount) ? 0 : amount);
                    }
                    return sum;
                }, 0);

                // 2. Generate Realistic Mock Distributions
                // Since we don't have historical data in the mock service, we approximate percentages
                setUserStats({
                    total: totalUsers,
                    daily: Math.floor(totalUsers * 0.35) + 12,  // Mock DAU
                    weekly: Math.floor(totalUsers * 0.65) + 24, // Mock WAU
                    monthly: Math.floor(totalUsers * 0.90) + 40 // Mock MAU
                });

                setRevStats({
                    total: totalRevenue,
                    daily: Math.floor(totalRevenue * 0.05) + 320,  // Mock Daily
                    weekly: Math.floor(totalRevenue * 0.25) + 2100, // Mock Weekly
                    monthly: Math.floor(totalRevenue * 0.85) + 5400 // Mock Monthly
                });

                setOrderStats({
                    total: totalOrders,
                    daily: Math.floor(totalOrders * 0.1) + 2,
                    weekly: Math.floor(totalOrders * 0.4) + 8,
                    monthly: Math.floor(totalOrders * 0.9) + 15
                });

                // 3. Generate Chart Data (Last 7 Days)
                const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
                const todayIndex = new Date().getDay(); // 0 is Sunday
                
                setChartData({
                    labels: ['05-20', '05-21', '05-22', '05-23', '05-24', '05-25', '今日'],
                    values: [1200, 1800, 1400, 2600, 2100, 3200, 2800] // Mock trend data
                });
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    const SectionTitle = ({ title, icon: Icon }: { title: string, icon: any }) => (
        <div className="flex items-center space-x-2 mb-4 mt-8 first:mt-0">
            <div className="p-1.5 bg-green-100 rounded-md text-green-700">
                <Icon size={18} />
            </div>
            <h2 className="text-lg font-bold text-gray-800">{title}</h2>
        </div>
    );

    if (isLoading) {
        return <div className="p-10 text-center text-gray-500">正在加载数据...</div>;
    }

    return (
        <div className="pb-10">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">仪表盘</h1>

            {/* 用户统计 Section */}
            <SectionTitle title="用户统计" icon={Users} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="总用户数"
                    value={userStats.total.toLocaleString()}
                    icon={<Users className="text-blue-500" />}
                    trend="+12% 总量"
                    trendColor="text-blue-500"
                />
                <StatCard
                    title="日活跃用户 (DAU)"
                    value={userStats.daily.toLocaleString()}
                    icon={<Activity className="text-emerald-500" />}
                    trend="+5.4% 环比"
                />
                <StatCard
                    title="周活跃用户 (WAU)"
                    value={userStats.weekly.toLocaleString()}
                    icon={<Users className="text-indigo-500" />}
                    trend="+2.1% 环比"
                />
                <StatCard
                    title="月活跃用户 (MAU)"
                    value={userStats.monthly.toLocaleString()}
                    icon={<Calendar className="text-purple-500" />}
                    trend="+8.9% 环比"
                />
            </div>

            {/* 收入统计 Section */}
            <SectionTitle title="收入统计" icon={DollarSign} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="总收入"
                    value={`¥${revStats.total.toLocaleString()}`}
                    icon={<CreditCard className="text-green-600" />}
                    trend="历史累计"
                    trendColor="text-gray-400"
                />
                <StatCard
                    title="今日收入"
                    value={`¥${revStats.daily.toLocaleString()}`}
                    icon={<DollarSign className="text-green-500" />}
                    trend="+12.5% 较昨日"
                />
                <StatCard
                    title="本周收入"
                    value={`¥${revStats.weekly.toLocaleString()}`}
                    icon={<TrendingUp className="text-orange-500" />}
                    trend="+8.2% 较上周"
                />
                <StatCard
                    title="本月收入"
                    value={`¥${revStats.monthly.toLocaleString()}`}
                    icon={<CreditCard className="text-teal-500" />}
                    trend="+15.3% 较上月"
                />
            </div>

            {/* 订单统计 Section */}
            <SectionTitle title="订单统计" icon={Receipt} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="总订单数"
                    value={orderStats.total.toLocaleString()}
                    icon={<FileText className="text-gray-500" />}
                    trend="历史累计"
                    trendColor="text-gray-400"
                />
                <StatCard
                    title="今日订单"
                    value={orderStats.daily.toLocaleString()}
                    icon={<Receipt className="text-blue-400" />}
                    trend="+3 单"
                />
                <StatCard
                    title="本周订单"
                    value={orderStats.weekly.toLocaleString()}
                    icon={<Receipt className="text-indigo-400" />}
                    trend="+12 单"
                />
                <StatCard
                    title="本月订单"
                    value={orderStats.monthly.toLocaleString()}
                    icon={<Receipt className="text-purple-400" />}
                    trend="+45 单"
                />
            </div>

            {/* 收入概览图表 */}
            <div className="mt-8 bg-white p-6 rounded-lg shadow border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">收入概览</h2>
                        <p className="text-sm text-gray-500 mt-1">近 7 天营收趋势分析</p>
                    </div>
                    <select className="border border-gray-300 rounded-md text-sm py-1 px-3 focus:outline-none focus:ring-1 focus:ring-green-500">
                        <option>近 7 天</option>
                        <option>近 30 天</option>
                        <option>本年度</option>
                    </select>
                </div>
                <div className="bg-gray-50/50 rounded-lg p-4 border border-gray-100">
                    <SimpleLineChart data={chartData.values} labels={chartData.labels} />
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;