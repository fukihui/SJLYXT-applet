
import React from 'react';

interface StatCardProps {
    title: string;
    value: string;
    icon: React.ReactElement;
    trend: string;
    trendColor?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, trendColor = 'text-green-500' }) => {
    return (
        <div className="bg-white p-5 rounded-lg shadow transition-all hover:shadow-md hover:-translate-y-1">
            <div className="flex justify-between items-start">
                <div className="flex flex-col">
                    <p className="text-sm text-gray-500">{title}</p>
                    <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
                </div>
                <div className="p-3 bg-gray-100 rounded-full">
                    {icon}
                </div>
            </div>
            <p className={`text-sm mt-4 font-medium ${trendColor}`}>{trend}</p>
        </div>
    );
};

export default StatCard;
