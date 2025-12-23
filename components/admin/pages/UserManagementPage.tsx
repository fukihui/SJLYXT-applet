
import React, { useState, useEffect } from 'react';
import { Search, Ban, CheckCircle, Trash2, Loader, User, Eye, Receipt } from 'lucide-react';
import { DataService } from '../../../services/dataService';
import Modal from '../../ui/Modal';
import { Order } from '../../../types';

const UserManagementPage: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    
    // Search states
    const [searchInput, setSearchInput] = useState('');
    const [activeSearchTerm, setActiveSearchTerm] = useState('');

    // Detail Modal State
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [userOrders, setUserOrders] = useState<Order[]>([]);
    const [detailTab, setDetailTab] = useState<'info' | 'orders'>('info');
    const [loadingDetails, setLoadingDetails] = useState(false);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const data = await DataService.getUsers();
            setUsers(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleSearch = () => {
        setActiveSearchTerm(searchInput);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const handleViewDetails = async (user: any) => {
        setSelectedUser(user);
        setDetailTab('info');
        setLoadingDetails(true);
        try {
            const orders = await DataService.getUserOrders(user.id);
            setUserOrders(orders);
        } catch (e) {
            console.error("Failed to load user details", e);
        } finally {
            setLoadingDetails(false);
        }
    };

    // Derived state for display
    const displayedUsers = users.filter(user => {
        if (!activeSearchTerm) return true;
        const term = activeSearchTerm.toLowerCase();
        return (
            user.nickname.toLowerCase().includes(term) ||
            String(user.id).includes(term) ||
            String(user.phone).includes(term)
        );
    });

    const toggleStatus = async (e: React.MouseEvent, id: string, currentStatus: string) => {
        e.stopPropagation(); // Prevent row click issues
        
        // Optimistic update for status
        const newStatus = currentStatus === '活跃' ? '禁用' : '活跃';
        setUsers(prevUsers => prevUsers.map(u => u.id === id ? { ...u, status: newStatus } : u));

        try {
            await DataService.updateUserStatus(id, newStatus);
        } catch (error) {
            // Revert on failure
            console.error("Status update failed", error);
            setUsers(prevUsers => prevUsers.map(u => u.id === id ? { ...u, status: currentStatus } : u));
            alert('状态更新失败');
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); // Prevent row click issues
        
        if(window.confirm('确定删除该用户吗？此操作无法撤销。')) {
            // Optimistic update: Remove immediately from UI
            const originalUsers = [...users];
            setUsers(prevUsers => prevUsers.filter(u => u.id !== id));

            try {
                await DataService.deleteUser(id);
                // Success - no need to do anything as UI is already updated
            } catch (error) {
                // Revert on failure
                console.error("Delete failed", error);
                setUsers(originalUsers);
                alert('删除失败，请稍后重试');
            }
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">用户管理</h1>
            
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex gap-2 w-full max-w-md">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="搜索用户昵称或ID..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        </div>
                        <button 
                            onClick={handleSearch}
                            className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition-colors whitespace-nowrap font-medium"
                        >
                            搜索
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">用户</th>
                                <th scope="col" className="px-6 py-3">用户ID</th>
                                <th scope="col" className="px-6 py-3">手机号</th>
                                <th scope="col" className="px-6 py-3">注册日期</th>
                                <th scope="col" className="px-6 py-3">状态</th>
                                <th scope="col" className="px-6 py-3">操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-8">
                                        <div className="flex justify-center items-center">
                                            <Loader className="animate-spin mr-2" /> 加载中...
                                        </div>
                                    </td>
                                </tr>
                            ) : displayedUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-8 text-gray-400">
                                        {activeSearchTerm ? '未找到匹配的用户' : '暂无用户数据'}
                                    </td>
                                </tr>
                            ) : displayedUsers.map(user => (
                                <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        <div className="flex items-center">
                                            {user.avatar ? (
                                                <img className="h-10 w-10 rounded-full object-cover shadow-sm" src={user.avatar} alt={user.nickname} />
                                            ) : (
                                                <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 shadow-sm">
                                                    <User size={20} />
                                                </div>
                                            )}
                                            <div className="pl-3">
                                                <div className="text-base font-semibold">{user.nickname}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{user.id}</td>
                                    <td className="px-6 py-4">{user.phone}</td>
                                    <td className="px-6 py-4">{user.regDate}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.status === '活跃' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <button 
                                                onClick={() => handleViewDetails(user)}
                                                className="text-blue-600 hover:text-blue-800 p-2 rounded hover:bg-blue-50 transition-colors"
                                                title="查看详情"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button 
                                                onClick={(e) => toggleStatus(e, user.id, user.status)}
                                                className={`${user.status === '活跃' ? 'text-orange-500 hover:text-orange-700' : 'text-green-600 hover:text-green-800'} p-2 rounded hover:bg-gray-100 transition-colors`}
                                                title={user.status === '活跃' ? '禁用' : '启用'}
                                            >
                                                {user.status === '活跃' ? <Ban size={18} /> : <CheckCircle size={18} />}
                                            </button>
                                            <button 
                                                onClick={(e) => handleDelete(e, user.id)} 
                                                className="text-red-600 hover:text-red-800 transition-colors p-2 rounded hover:bg-red-50"
                                                title="删除用户"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* User Details Modal */}
            <Modal isOpen={!!selectedUser} onClose={() => setSelectedUser(null)} title="用户详情">
                {selectedUser && (
                    <div className="space-y-6">
                        {/* Detail Tabs */}
                        <div className="flex space-x-4 border-b border-gray-200">
                             <button 
                                onClick={() => setDetailTab('info')}
                                className={`pb-2 px-2 text-sm font-medium transition-colors ${detailTab === 'info' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
                             >
                                 基本信息
                             </button>
                             <button 
                                onClick={() => setDetailTab('orders')}
                                className={`pb-2 px-2 text-sm font-medium transition-colors ${detailTab === 'orders' ? 'border-b-2 border-green-600 text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
                             >
                                 订单记录 ({userOrders.length})
                             </button>
                        </div>

                        {loadingDetails ? (
                             <div className="flex justify-center py-10"><Loader className="animate-spin text-green-600" /></div>
                        ) : (
                            <div className="min-h-[200px]">
                                {detailTab === 'info' && (
                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-4">
                                            <img src={selectedUser.avatar || 'https://via.placeholder.com/150'} className="w-20 h-20 rounded-full border" alt=""/>
                                            <div>
                                                <h3 className="text-xl font-bold">{selectedUser.nickname}</h3>
                                                <p className="text-gray-500 text-sm">ID: {selectedUser.id}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                            <div>
                                                <label className="text-xs text-gray-500">手机号码</label>
                                                <p className="font-medium text-gray-900">{selectedUser.phone}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-500">注册日期</label>
                                                <p className="font-medium text-gray-900">{selectedUser.regDate}</p>
                                            </div>
                                            <div>
                                                <label className="text-xs text-gray-500">账号状态</label>
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${selectedUser.status === '活跃' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                    {selectedUser.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {detailTab === 'orders' && (
                                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                                        {userOrders.length === 0 ? <p className="text-center text-gray-400 py-4">无订单记录</p> : 
                                            userOrders.map(order => (
                                                <div key={order.id} className="flex justify-between items-center bg-gray-50 p-3 rounded border border-gray-100">
                                                    <div>
                                                        <p className="font-bold text-sm text-gray-800">{order.title}</p>
                                                        <p className="text-xs text-gray-500">{order.date}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-gray-900">{order.amount}</p>
                                                        <span className="text-xs text-green-600">{order.status}</span>
                                                    </div>
                                                </div>
                                            ))
                                        }
                                    </div>
                                )}
                            </div>
                        )}
                        
                        <div className="flex justify-end pt-4 border-t">
                             <button onClick={() => setSelectedUser(null)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors">关闭</button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default UserManagementPage;
