import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, ShoppingBag, CreditCard, Settings, 
  TrendingUp, ArrowUpRight, ArrowDownRight, Search, Filter, 
  MoreHorizontal, CheckCircle, XCircle, Clock, Loader2,
  LogOut, Bell, ChevronDown, User as UserIcon, Shield
} from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'motion/react';
import Logo from '../components/Logo';

const AdminDashboard: React.FC = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState<any[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async (tab: string) => {
    setLoading(true);
    try {
      let endpoint = '/api/admin/stats';
      if (tab === 'users') endpoint = '/api/admin/users';
      if (tab === 'ads' || tab === 'dashboard') endpoint = '/api/admin/ads';
      if (tab === 'payments') endpoint = '/api/admin/payments';

      const res = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const result = await res.json();
      
      if (tab === 'dashboard') {
        const statsRes = await fetch('/api/admin/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const statsData = await statsRes.json();
        setStats(statsData);
        setData(result.slice(0, 5)); // Recent ads for dashboard
      } else {
        setData(result);
      }
    } catch (err) {
      console.error(`Error fetching ${tab}:`, err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    fetchData(activeTab);
  }, [user, navigate, token, activeTab]);

  const handleConfirmPayment = async (id: number) => {
    setActionLoading(`payment-${id}`);
    try {
      await fetch(`/api/admin/payments/${id}/confirm`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData(activeTab);
    } catch (err) {
      console.error('Error confirming payment:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateAdStatus = async (id: number, status?: string, is_featured?: boolean, is_afilhado?: boolean) => {
    setActionLoading(`ad-${id}`);
    try {
      await fetch(`/api/admin/ads/${id}/status`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, is_featured, is_afilhado })
      });
      fetchData(activeTab);
    } catch (err) {
      console.error('Error updating ad status:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return;
    setActionLoading(`user-${id}`);
    try {
      await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchData(activeTab);
    } catch (err) {
      console.error('Error deleting user:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateUserStatus = async (id: number, is_verified: boolean) => {
    setActionLoading(`user-status-${id}`);
    try {
      await fetch(`/api/admin/users/${id}/status`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_verified })
      });
      fetchData(activeTab);
    } catch (err) {
      console.error('Error updating user status:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const chartData = [
    { name: 'Jan', revenue: 45000 },
    { name: 'Fev', revenue: 52000 },
    { name: 'Mar', revenue: 38000 },
    { name: 'Abr', revenue: 65000 },
    { name: 'Mai', revenue: 48000 },
    { name: 'Jun', revenue: 72000 },
    { name: 'Jul', revenue: 55000 },
    { name: 'Ago', revenue: 60000 },
    { name: 'Set', revenue: 58000 },
    { name: 'Out', revenue: 75000 },
    { name: 'Nov', revenue: 82000 },
    { name: 'Dez', revenue: 95000 },
  ];

  const renderContent = () => {
    if (loading) return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF851B]" />
      </div>
    );

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Anúncios Totais', value: stats?.totalAds || 0, color: 'bg-blue-500' },
                { label: 'Vendas de Anúncios', value: stats?.totalRevenue || 0, color: 'bg-orange-500', isCurrency: true },
                { label: 'Anúncios Ativos', value: stats?.totalAds || 0, color: 'bg-green-500' },
                { label: 'Anúncios Pendentes', value: stats?.pendingPayments || 0, color: 'bg-red-500' },
              ].map((stat, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`${stat.color} p-6 rounded-2xl text-white shadow-lg`}
                >
                  <p className="text-white/80 text-sm font-medium uppercase tracking-wider">{stat.label}</p>
                  <h3 className="text-3xl font-bold mt-2">
                    {stat.isCurrency ? `Kz ${stat.value.toLocaleString()}` : stat.value.toLocaleString()}
                  </h3>
                </motion.div>
              ))}
            </div>

            {/* Chart Section */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-[#001F3F]">Pagamentos Recebidos</h3>
                <div className="flex gap-2">
                  <select className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none">
                    <option>Anual</option>
                    <option>Mensal</option>
                  </select>
                </div>
              </div>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0074D9" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#0074D9" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Area type="monotone" dataKey="revenue" stroke="#0074D9" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Ads Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold text-[#001F3F]">Últimos Anúncios</h3>
                <button onClick={() => setActiveTab('ads')} className="text-[#0074D9] text-sm font-bold hover:underline">Ver Todos</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Título</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Usuário</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Categoria</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Preço</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Destaque</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Afilhado</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.map(ad => (
                      <tr key={ad.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                              <img src={ad.thumbnail || 'https://picsum.photos/seed/ad/100/100'} alt="" className="w-full h-full object-cover" />
                            </div>
                            <span className="font-bold text-gray-900">{ad.title}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{ad.user_name}</td>
                        <td className="px-6 py-4">
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs font-medium">{ad.category_name}</span>
                        </td>
                        <td className="px-6 py-4 font-bold text-[#001F3F]">Kz {ad.price.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                            ad.status === 'active' ? 'bg-green-100 text-green-600' : 
                            ad.status === 'pending' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {ad.status === 'active' ? 'Ativo' : ad.status === 'pending' ? 'Pendente' : 'Rejeitado'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleUpdateAdStatus(ad.id, ad.status, !ad.is_featured, ad.is_afilhado)}
                            className={`w-10 h-5 rounded-full relative transition-colors ${ad.is_featured ? 'bg-[#FF851B]' : 'bg-gray-200'}`}
                          >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${ad.is_featured ? 'left-6' : 'left-1'}`}></div>
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleUpdateAdStatus(ad.id, ad.status, ad.is_featured, !ad.is_afilhado)}
                            className={`w-10 h-5 rounded-full relative transition-colors ${ad.is_afilhado ? 'bg-emerald-500' : 'bg-gray-200'}`}
                          >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${ad.is_afilhado ? 'left-6' : 'left-1'}`}></div>
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => navigate(`/ad/${ad.id}`)} className="bg-[#0074D9] text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-[#0063b8] transition-colors">
                            Ver Detalhes
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'users':
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-xl font-bold text-[#001F3F]">Gestão de Usuários</h3>
              <div className="flex gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                  <input type="text" placeholder="Pesquisar usuários..." className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#0074D9]" />
                </div>
                <button className="bg-white border border-gray-200 p-2 rounded-xl text-gray-500 hover:text-[#0074D9]"><Filter className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Nome</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Cidade</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Cargo</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Verificado</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#0074D9]/10 flex items-center justify-center text-[#0074D9] font-bold">
                            {u.name.charAt(0)}
                          </div>
                          <span className="font-bold text-gray-900">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{u.email}</td>
                      <td className="px-6 py-4 text-gray-500">{u.city}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleUpdateUserStatus(u.id, !u.is_verified)}
                          className={`w-10 h-5 rounded-full relative transition-colors ${u.is_verified ? 'bg-blue-500' : 'bg-gray-200'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${u.is_verified ? 'left-6' : 'left-1'}`}></div>
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleDeleteUser(u.id)}
                          disabled={u.role === 'admin' || actionLoading === `user-${u.id}`}
                          className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-30"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'ads':
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-xl font-bold text-[#001F3F]">Moderação de Anúncios</h3>
              <div className="flex gap-3">
                <select className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none">
                  <option>Todos Status</option>
                  <option>Pendentes</option>
                  <option>Ativos</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Título</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Vendedor</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Preço</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Destaque</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Afilhado</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.map(ad => (
                    <tr key={ad.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{ad.title}</td>
                      <td className="px-6 py-4 text-gray-500">{ad.user_name}</td>
                      <td className="px-6 py-4 font-bold text-[#001F3F]">Kz {ad.price.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                          ad.status === 'active' ? 'bg-green-100 text-green-600' : 
                          ad.status === 'pending' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
                        }`}>
                          {ad.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleUpdateAdStatus(ad.id, ad.status, !ad.is_featured, ad.is_afilhado)}
                          className={`w-10 h-5 rounded-full relative transition-colors ${ad.is_featured ? 'bg-[#FF851B]' : 'bg-gray-200'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${ad.is_featured ? 'left-6' : 'left-1'}`}></div>
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => handleUpdateAdStatus(ad.id, ad.status, ad.is_featured, !ad.is_afilhado)}
                          className={`w-10 h-5 rounded-full relative transition-colors ${ad.is_afilhado ? 'bg-emerald-500' : 'bg-gray-200'}`}
                        >
                          <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${ad.is_afilhado ? 'left-6' : 'left-1'}`}></div>
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2">
                        {ad.status === 'pending' && (
                          <button 
                            onClick={() => handleUpdateAdStatus(ad.id, 'active')}
                            className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleUpdateAdStatus(ad.id, 'rejected')}
                          className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'payments':
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-xl font-bold text-[#001F3F]">Pagamentos</h3>
              <div className="flex gap-3">
                <button className="bg-[#0074D9] text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#0063b8]">Exportar Relatório</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Referência</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Usuário</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Valor</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-bold text-gray-900">{p.reference}</td>
                      <td className="px-6 py-4 text-gray-500">{p.user_name}</td>
                      <td className="px-6 py-4 font-bold text-[#001F3F]">Kz {p.amount.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${p.status === 'confirmed' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {p.status === 'pending' && (
                          <button 
                            onClick={() => handleConfirmPayment(p.id)}
                            disabled={actionLoading === `payment-${p.id}`}
                            className="bg-[#FF851B] text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-[#e67616] disabled:opacity-50"
                          >
                            Confirmar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="max-w-4xl space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-[#001F3F] mb-8">Configurações do Site</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Nome do Site</label>
                    <input type="text" defaultValue="EduVendas AO" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0074D9]" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email de Contato</label>
                    <input type="email" defaultValue="alcinogarcia14@gmail.com" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0074D9]" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Moeda Principal</label>
                    <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-[#0074D9]">
                      <option>Kwanza (Kz)</option>
                      <option>Dólar ($)</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div>
                      <p className="font-bold text-gray-900">Modo Manutenção</p>
                      <p className="text-xs text-gray-500">Desativa o site para visitantes</p>
                    </div>
                    <div className="w-12 h-6 bg-gray-200 rounded-full relative cursor-pointer">
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-10 flex justify-end">
                <button className="bg-[#FF851B] text-white px-10 py-4 rounded-xl font-bold hover:bg-[#e67616] transition-all shadow-lg shadow-orange-500/20">
                  Salvar Alterações
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-xl font-bold text-[#001F3F] mb-6">Segurança do Painel</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-[#0074D9]" />
                    <div>
                      <p className="font-bold text-gray-900">Autenticação de Dois Fatores</p>
                      <p className="text-xs text-gray-500">Aumente a segurança da sua conta admin</p>
                    </div>
                  </div>
                  <button className="text-[#0074D9] text-sm font-bold">Ativar</button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="p-8 text-center text-gray-500">Em desenvolvimento...</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      {/* Sidebar */}
      <aside className="w-72 bg-[#001F3F] text-white hidden md:flex flex-col sticky top-0 h-screen">
        <div className="p-10">
          <Logo className="h-10 w-auto text-white" variant="dark" />
          <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mt-4">Admin Panel v2.0</p>
        </div>
        
        <nav className="flex-grow px-6 space-y-1.5">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'users', label: 'Usuários', icon: Users },
            { id: 'ads', label: 'Anúncios', icon: ShoppingBag },
            { id: 'payments', label: 'Pagamentos', icon: CreditCard },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
                activeTab === item.id 
                ? 'bg-[#FF851B] text-white shadow-lg shadow-orange-500/20' 
                : 'text-white/50 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-white' : 'text-white/30'}`} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 space-y-2">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${
              activeTab === 'settings' 
              ? 'bg-[#FF851B] text-white' 
              : 'text-white/50 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="font-bold text-sm">Configurações</span>
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-bold text-sm">Sair do Painel</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col min-w-0">
        {/* Header */}
        <header className="h-24 bg-white border-b border-gray-100 flex items-center justify-between px-10 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="md:hidden">
              <button className="p-2 bg-gray-100 rounded-lg"><MoreHorizontal className="w-5 h-5" /></button>
            </div>
            <div>
              <h1 className="text-xl font-black text-[#001F3F] capitalize">{activeTab}</h1>
              <div className="flex items-center gap-2 text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">
                <span>Admin</span>
                <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                <span className="text-[#FF851B]">{activeTab}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden lg:flex relative">
              <Search className="absolute left-4 top-3 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Pesquisar no painel..." 
                className="pl-12 pr-6 py-3 bg-gray-50 border border-gray-100 rounded-2xl w-80 text-sm outline-none focus:ring-2 focus:ring-[#0074D9] transition-all"
              />
            </div>
            
            <div className="flex items-center gap-6">
              <button className="relative p-2 text-gray-400 hover:text-[#001F3F] transition-colors">
                <Bell className="w-6 h-6" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
              
              <div className="h-10 w-[1px] bg-gray-100"></div>
              
              <div className="flex items-center gap-3 cursor-pointer group">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-[#001F3F] group-hover:text-[#FF851B] transition-colors">{user?.name}</p>
                  <p className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">Administrador Master</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#001F3F] flex items-center justify-center text-white font-bold shadow-lg shadow-blue-900/10">
                  {user?.name?.charAt(0)}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-[#001F3F]" />
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="p-10 flex-grow">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
