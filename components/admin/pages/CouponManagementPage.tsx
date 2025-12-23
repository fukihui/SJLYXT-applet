import React, { useEffect, useState } from 'react';
// FIX: Imported Coupon and CouponTemplate types to resolve export errors.
import { Coupon, CouponTemplate, UserProfile } from '../../../types';
import { DataService } from '../../../services/dataService';
import { Search, Ticket, Plus, Calendar, Clock, User, AlertCircle, CheckCircle, Trash2, Send, Tag, Hourglass, Power, ExternalLink } from 'lucide-react';
import Modal from '../../ui/Modal';

const CouponManagementPage: React.FC = () => {
    // 数据状态
    const [templates, setTemplates] = useState<CouponTemplate[]>([]);
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [users, setUsers] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);

    // 搜索和筛选
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('所有状态');

    // 弹窗状态：新建模版
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<Partial<CouponTemplate>>({
        name: '', type: 'fixed', value: 10, validityDays: 30, status: 'normal'
    });

    // 弹窗状态：发放优惠券
    const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<CouponTemplate | null>(null);
    const [targetType, setTargetType] = useState<'all' | 'specific'>('all');
    const [targetIds, setTargetIds] = useState('');
    const [issuing, setIssuing] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [tData, cData, uData] = await Promise.all([
                DataService.getCouponTemplates(),
                DataService.getCoupons(),
                DataService.getUsers()
            ]);
            setTemplates(tData || []);
            setCoupons(cData || []);
            setUsers(uData || []);
        } catch (error) {
            console.error("Failed to load coupon data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // 过滤发放记录
    const filteredCoupons = coupons.filter(c => {
        const q = searchQuery.toLowerCase();
        const matchesSearch = 
            (c.userId && c.userId.toLowerCase().includes(q)) || 
            (c.userPhone && c.userPhone.includes(q)) || 
            (c.title && c.title.toLowerCase().includes(q));
        
        const matchesStatus = filterStatus === '所有状态' || 
            (filterStatus === '未使用' && c.status === 'unused') ||
            (filterStatus === '已使用' && c.status === 'used') ||
            (filterStatus === '已过期' && c.status === 'expired');
        
        return matchesSearch && matchesStatus;
    });

    // --- 模版操作 ---
    const handleSaveTemplate = async () => {
        if (!editingTemplate.name || !editingTemplate.value) return alert('请完善信息');
        const now = new Date().toLocaleString();
        const newT: CouponTemplate = {
            id: editingTemplate.id || 'T' + Date.now(),
            name: editingTemplate.name!,
            type: editingTemplate.type as any,
            value: Number(editingTemplate.value),
            createdAt: editingTemplate.createdAt || now,
            publishedAt: editingTemplate.publishedAt || now,
            validityDays: Number(editingTemplate.validityDays) || 30,
            status: editingTemplate.status as any || 'normal'
        };
        await DataService.saveCouponTemplate(newT);
        setIsTemplateModalOpen(false);
        await loadData();
    };

    const handleDeleteTemplate = async (id: string) => {
        if (!id) return;
        if (confirm('确定删除此模版吗？这不会影响已经发放到用户手中的优惠券，但该模版将无法再次使用。')) {
            // 乐观 UI 更新：立即从本地模版列表中移除
            const previousTemplates = [...templates];
            setTemplates(prev => prev.filter(t => t.id !== id));

            try {
                await DataService.deleteCouponTemplate(id);
                // 静默同步一次
                const freshTemplates = await DataService.getCouponTemplates();
                setTemplates(freshTemplates || []);
            } catch (error) {
                console.error("Delete template failed:", error);
                alert('删除失败，请稍后重试');
                setTemplates(previousTemplates); // 失败时回滚
            }
        }
    };

    const toggleTemplateStatus = async (t: CouponTemplate) => {
        const newStatus: 'normal' | 'expired' = t.status === 'normal' ? 'expired' : 'normal';
        const updated: CouponTemplate = { ...t, status: newStatus };
        
        // 乐观更新状态
        setTemplates(prev => prev.map(item => item.id === t.id ? updated : item));
        
        try {
            await DataService.saveCouponTemplate(updated);
        } catch (error) {
            setTemplates(prev => prev.map(item => item.id === t.id ? t : item)); // 回滚
        }
    };

    // --- 发放操作 ---
    const openIssueModal = (t: CouponTemplate) => {
        setSelectedTemplate(t);
        setTargetType('all');
        setTargetIds('');
        setIsIssueModalOpen(true);
    };

    const handleIssue = async () => {
        if (!selectedTemplate) return;
        setIssuing(true);
        try {
            let recipients: UserProfile[] = [];
            if (targetType === 'all') {
                recipients = users;
            } else {
                const ids = targetIds.split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
                recipients = users.filter(u => ids.includes(u.id) || ids.includes(u.phone));
            }

            if (recipients.length === 0) {
                alert('未找到有效用户');
                setIssuing(false);
                return;
            }

            const expiry = new Date();
            expiry.setDate(expiry.getDate() + selectedTemplate.validityDays);
            const expiryStr = expiry.toISOString().split('T')[0];

            const batch: Coupon[] = recipients.map(u => ({
                id: 'C' + Math.random().toString(36).substr(2, 9).toUpperCase(),
                userId: u.id,
                userPhone: u.phone,
                title: selectedTemplate.name,
                type: selectedTemplate.type,
                value: selectedTemplate.value,
                description: `${selectedTemplate.name} (后台发放)`,
                expiryDate: expiryStr,
                status: 'unused',
                templateId: selectedTemplate.id
            }));

            await DataService.issueCoupons(batch);
            setIsIssueModalOpen(false);
            await loadData();
            alert(`成功发放给 ${recipients.length} 位用户`);
        } catch (e) {
            alert('发放失败');
        } finally {
            setIssuing(false);
        }
    };

    const handleDeleteCoupon = async (id: string) => {
        if (!id) return;
        if (confirm('确定删除此条发放记录吗？')) {
            const previousCoupons = [...coupons];
            setCoupons(prev => prev.filter(c => c.id !== id));

            try {
                await DataService.deleteCoupon(id);
                const fresh = await DataService.getCoupons();
                setCoupons(fresh || []);
            } catch (error) {
                setCoupons(previousCoupons);
                alert('删除失败');
            }
        }
    };

    return (
        <div className="animate-fade-in space-y-10 pb-20">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">营销中心</h1>
                    <p className="text-gray-500 mt-2 font-medium">设计优惠方案并精准触达您的用户</p>
                </div>
                <button 
                    type="button"
                    onClick={() => { setEditingTemplate({ name: '', type: 'fixed', value: 10, validityDays: 30, status: 'normal' }); setIsTemplateModalOpen(true); }}
                    className="bg-gray-900 text-white px-8 py-3 rounded-2xl flex items-center shadow-xl hover:bg-black transition-all transform hover:scale-105 active:scale-95 font-bold"
                >
                    <Plus size={20} className="mr-2" /> 创建新券模版
                </button>
            </div>

            {/* Section 1: Coupon Templates (The master records) */}
            <section className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex items-center justify-between">
                    <h2 className="text-xl font-black text-gray-800 flex items-center">
                        <Tag className="mr-3 text-red-500" /> 优惠券模版库
                    </h2>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest bg-white px-4 py-1.5 rounded-full border">Master Repository</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b">
                                <th className="px-8 py-5">模版名称 / 面值</th>
                                <th className="px-8 py-5">创建/发布时间</th>
                                <th className="px-8 py-5">有效时长</th>
                                <th className="px-8 py-5 text-center">当前状态</th>
                                <th className="px-8 py-5 text-right">操作管理</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {templates.length === 0 && !loading && (
                                <tr><td colSpan={5} className="text-center py-12 text-gray-400 italic">暂无模版数据，点击右上角创建</td></tr>
                            )}
                            {templates.map(t => (
                                <tr key={t.id} className="hover:bg-gray-50/80 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center">
                                            <div className="p-3 bg-red-50 rounded-2xl text-red-500 mr-4 group-hover:scale-110 transition-transform">
                                                <Ticket size={24} />
                                            </div>
                                            <div>
                                                <div className="font-black text-gray-900 text-lg">{t.name}</div>
                                                <div className="text-red-500 font-black flex items-center mt-0.5">
                                                    {t.type === 'fixed' ? `¥${t.value} 立减` : `${t.value}折 优惠`}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-sm">
                                        <div className="text-gray-400 flex items-center mb-1"><Clock size={12} className="mr-1.5"/> 创建: {t.createdAt}</div>
                                        <div className="text-gray-900 font-bold flex items-center"><Send size={12} className="mr-1.5 text-blue-500"/> 发布: {t.publishedAt}</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="inline-flex items-center px-3 py-1 bg-amber-50 text-amber-700 rounded-xl font-black text-xs">
                                            <Hourglass size={12} className="mr-1.5" /> {t.validityDays} 天有效
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                            t.status === 'normal' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-gray-100 text-gray-400 border-gray-200'
                                        }`}>
                                            {t.status === 'normal' ? '正常运行' : '已到期'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex justify-end space-x-2">
                                            <button type="button" onClick={() => openIssueModal(t)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="发放此券"><ExternalLink size={20}/></button>
                                            <button type="button" onClick={() => toggleTemplateStatus(t)} className={`p-2 rounded-xl transition-all ${t.status === 'normal' ? 'text-orange-500 hover:bg-orange-50' : 'text-green-500 hover:bg-green-50'}`} title={t.status === 'normal' ? '设为到期' : '恢复正常'}><Power size={20}/></button>
                                            <button type="button" onClick={() => handleDeleteTemplate(t.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="彻底删除模版"><Trash2 size={20}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Section 2: Distribution Records (Individual coupons issued to users) */}
            <section className="bg-white rounded-[2.5rem] shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="text-xl font-black text-gray-800 flex items-center">
                        <Send className="mr-3 text-blue-500" /> 发放记录流水
                    </h2>
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="搜索用户 / 手机号 / 券名" 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 w-64 text-sm font-medium"
                            />
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        </div>
                        <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-gray-50 border-none rounded-2xl py-2.5 px-4 text-sm font-bold focus:ring-2 focus:ring-blue-500"
                        >
                            <option>所有状态</option>
                            <option>未使用</option>
                            <option>已使用</option>
                            <option>已过期</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50/50">
                            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b">
                                <th className="px-8 py-4">持有用户</th>
                                <th className="px-8 py-4">优惠券内容</th>
                                <th className="px-8 py-4">到期时间</th>
                                <th className="px-8 py-4">使用详情</th>
                                <th className="px-8 py-4 text-center">当前状态</th>
                                <th className="px-8 py-4 text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredCoupons.map(coupon => (
                                <tr key={coupon.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="px-8 py-5">
                                        <div className="font-bold text-gray-900">{coupon.userPhone || '系统用户'}</div>
                                        <div className="text-[10px] text-gray-400 font-mono">UID: {coupon.userId}</div>
                                    </td>
                                    <td className="px-8 py-5 font-bold text-gray-800">
                                        {coupon.title}
                                        <div className="text-[10px] text-red-500 uppercase mt-0.5">
                                            {coupon.type === 'fixed' ? `Value ¥${coupon.value}` : `${coupon.value}0% OFF`}
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 font-mono text-gray-500">{coupon.expiryDate}</td>
                                    <td className="px-8 py-5 text-xs">
                                        {coupon.status === 'used' ? (
                                            <div className="text-gray-400">使用于: <br/>{coupon.usedDate}</div>
                                        ) : (
                                            <div className="text-gray-300 italic">尚未消耗</div>
                                        )}
                                    </td>
                                    <td className="px-8 py-5 text-center">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black border ${
                                            coupon.status === 'unused' ? 'bg-green-50 text-green-700 border-green-100' :
                                            coupon.status === 'used' ? 'bg-gray-100 text-gray-500 border-gray-200' :
                                            'bg-red-50 text-red-400 border-red-100'
                                        }`}>
                                            {coupon.status === 'unused' ? '未使用' : coupon.status === 'used' ? '已核销' : '已过期'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <button type="button" onClick={() => handleDeleteCoupon(coupon.id)} className="text-gray-300 hover:text-red-500 p-2"><Trash2 size={16}/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredCoupons.length === 0 && <div className="text-center py-20 text-gray-400 font-medium italic">未检索到匹配的记录数据</div>}
                </div>
            </section>

            {/* Modal: New/Edit Template */}
            <Modal isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} title="模版设计中心">
                <div className="space-y-6">
                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-4">
                         <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">优惠券名称</label>
                            <input 
                                type="text" 
                                value={editingTemplate.name}
                                onChange={e => setEditingTemplate({...editingTemplate, name: e.target.value})}
                                placeholder="如：店庆狂欢全场立减券"
                                className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-gray-900 font-bold text-gray-800"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">券类型</label>
                                <select 
                                    value={editingTemplate.type}
                                    onChange={e => setEditingTemplate({...editingTemplate, type: e.target.value as any})}
                                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-gray-900 font-bold"
                                >
                                    <option value="fixed">固定金额立减 (¥)</option>
                                    <option value="discount">折扣比率 (折)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">面值/折扣</label>
                                <input 
                                    type="number" 
                                    value={editingTemplate.value}
                                    onChange={e => setEditingTemplate({...editingTemplate, value: Number(e.target.value)})}
                                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-gray-900 font-black text-red-600"
                                />
                            </div>
                        </div>
                         <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">有效时长 (天)</label>
                            <input 
                                type="number" 
                                value={editingTemplate.validityDays}
                                onChange={e => setEditingTemplate({...editingTemplate, validityDays: Number(e.target.value)})}
                                className="w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-gray-900 font-bold text-gray-800"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onClick={() => setIsTemplateModalOpen(false)} className="px-6 py-3 text-gray-500 font-bold">放弃</button>
                        <button type="button" onClick={handleSaveTemplate} className="px-10 py-3 bg-gray-900 text-white font-black rounded-2xl shadow-xl hover:bg-black transition-all">保存模版记录</button>
                    </div>
                </div>
            </Modal>

            {/* Modal: Issue Coupons */}
            <Modal isOpen={isIssueModalOpen} onClose={() => setIsIssueModalOpen(false)} title="快速发放优惠券">
                <div className="space-y-6">
                    {selectedTemplate && (
                        <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 flex items-center justify-between">
                            <div className="flex items-center">
                                <div className="p-3 bg-white rounded-2xl text-blue-500 mr-4 shadow-sm"><Ticket size={24}/></div>
                                <div>
                                    <div className="font-black text-gray-900 text-lg">{selectedTemplate.name}</div>
                                    <div className="text-xs text-blue-600 font-bold uppercase tracking-widest">
                                        Ready to Dispatch · {selectedTemplate.validityDays} Days Validity
                                    </div>
                                </div>
                            </div>
                            <div className="text-2xl font-black text-blue-900">
                                {selectedTemplate.type === 'fixed' ? `¥${selectedTemplate.value}` : `${selectedTemplate.value}折`}
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">选择发放对象</h3>
                        <div className="flex p-1 bg-gray-100 rounded-2xl border border-gray-200">
                            <button 
                                type="button"
                                onClick={() => setTargetType('all')}
                                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${targetType === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                全体注册用户 ({users.length})
                            </button>
                            <button 
                                type="button"
                                onClick={() => setTargetType('specific')}
                                className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${targetType === 'specific' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                指定特定白名单
                            </button>
                        </div>

                        {targetType === 'specific' && (
                            <div className="animate-fade-in">
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">输入用户手机号/ID (逗号或换行分隔)</label>
                                <textarea 
                                    rows={4}
                                    value={targetIds}
                                    onChange={e => setTargetIds(e.target.value)}
                                    placeholder="13800138000, 15912345678..."
                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t">
                        <button type="button" onClick={() => setIsIssueModalOpen(false)} className="px-6 py-3 text-gray-500 font-bold">取消</button>
                        <button 
                            type="button"
                            onClick={handleIssue} 
                            disabled={issuing}
                            className={`px-12 py-3 bg-blue-600 text-white font-black rounded-2xl shadow-xl hover:bg-blue-700 active:scale-95 transition-all flex items-center ${issuing ? 'opacity-50' : ''}`}
                        >
                            {issuing ? <div className="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : <Send size={18} className="mr-2" />}
                            立即执行发放任务
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default CouponManagementPage;