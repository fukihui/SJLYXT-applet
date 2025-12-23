
import React, { useEffect, useState } from 'react';
import { Feedback } from '../../../types';
import { DataService } from '../../../services/dataService';
import { MessageSquare, CheckCircle, Clock, Search, Image as ImageIcon } from 'lucide-react';
import Modal from '../../ui/Modal';

const FeedbackManagementPage: React.FC = () => {
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'read' | 'unread'>('all');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const data = await DataService.getFeedback();
        setFeedbacks(data);
        setLoading(false);
    };

    const handleMarkAsRead = async (id: string) => {
        await DataService.updateFeedbackStatus(id, 'read');
        setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status: 'read' } : f));
    };

    const filteredData = feedbacks.filter(f => {
        const matchesSearch = f.content.includes(searchQuery) || f.userId.includes(searchQuery) || (f.userPhone && f.userPhone.includes(searchQuery));
        const matchesStatus = statusFilter === 'all' || f.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">建议反馈管理</h1>

            <div className="bg-white p-6 rounded-lg shadow">
                 <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div className="relative w-full md:w-96">
                        <input 
                            type="text" 
                            placeholder="搜索内容 / 用户ID / 手机号" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </div>

                    <div className="flex space-x-2">
                        <button 
                            onClick={() => setStatusFilter('all')}
                            className={`px-4 py-2 rounded-md text-sm ${statusFilter === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600'}`}
                        >
                            全部
                        </button>
                        <button 
                            onClick={() => setStatusFilter('unread')}
                            className={`px-4 py-2 rounded-md text-sm ${statusFilter === 'unread' ? 'bg-green-600 text-white' : 'bg-green-50 text-green-600'}`}
                        >
                            未读
                        </button>
                        <button 
                             onClick={() => setStatusFilter('read')}
                             className={`px-4 py-2 rounded-md text-sm ${statusFilter === 'read' ? 'bg-gray-300 text-gray-800' : 'bg-gray-100 text-gray-500'}`}
                        >
                            已读
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {loading ? (
                         <p className="text-center py-8 text-gray-400">加载中...</p>
                    ) : filteredData.length === 0 ? (
                         <p className="text-center py-8 text-gray-400">暂无反馈数据</p>
                    ) : (
                        filteredData.map(item => (
                            <div key={item.id} className={`border rounded-lg p-4 transition-all ${item.status === 'unread' ? 'bg-white border-green-200 shadow-sm' : 'bg-gray-50 border-gray-200 opacity-80'}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center space-x-2">
                                        <span className={`px-2 py-0.5 text-xs rounded font-bold uppercase ${
                                            item.type === 'suggestion' ? 'bg-blue-100 text-blue-700' :
                                            item.type === 'complaint' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'
                                        }`}>
                                            {item.type === 'suggestion' ? '建议' : item.type === 'complaint' ? '投诉' : '其他'}
                                        </span>
                                        <span className="text-xs text-gray-400">{item.date}</span>
                                    </div>
                                    {item.status === 'unread' ? (
                                        <button 
                                            onClick={() => handleMarkAsRead(item.id)}
                                            className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200 transition-colors flex items-center"
                                        >
                                            <CheckCircle size={12} className="mr-1" /> 标记已读
                                        </button>
                                    ) : (
                                        <span className="text-xs text-gray-400 flex items-center"><CheckCircle size={12} className="mr-1" /> 已读</span>
                                    )}
                                </div>
                                
                                <p className="text-gray-800 text-sm mb-3 whitespace-pre-wrap">{item.content}</p>
                                
                                {item.images && item.images.length > 0 && (
                                    <div className="flex gap-2 mb-3">
                                        {item.images.map((img, idx) => (
                                            <div key={idx} className="relative w-16 h-16 rounded border overflow-hidden cursor-pointer" onClick={() => setSelectedImage(img)}>
                                                <img src={img} className="w-full h-full object-cover" alt="feedback" />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                                    <div className="flex space-x-4">
                                        <span>用户ID: {item.userId}</span>
                                        {item.userPhone && <span>联系方式: {item.userPhone}</span>}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <Modal isOpen={!!selectedImage} onClose={() => setSelectedImage(null)} title="查看图片">
                <div className="flex justify-center">
                    <img src={selectedImage || ''} className="max-w-full max-h-[70vh] object-contain rounded" alt="Large view" />
                </div>
            </Modal>
        </div>
    );
};

export default FeedbackManagementPage;
