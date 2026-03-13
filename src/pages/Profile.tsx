import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Ad, Payment } from '../types';
import AdCard from '../components/AdCard';
import { User, Settings, ShoppingBag, CreditCard, Heart, LogOut, ChevronRight, MapPin, Phone, Mail } from 'lucide-react';
import { motion } from 'motion/react';

const Profile: React.FC = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [ads, setAds] = useState<Ad[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [activeTab, setActiveTab] = useState('ads');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        const res = await fetch('/api/ads'); // In a real app, this would be filtered by user
        const data = await res.json();
        setAds(data.filter((ad: Ad) => ad.user_id === user.id));
      } catch (err) {
        console.error('Error fetching user data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center">
            <div className="w-24 h-24 bg-[#001F3F] text-white rounded-3xl flex items-center justify-center text-3xl font-bold mx-auto mb-4">
              {user.name[0]}
            </div>
            <h2 className="text-xl font-bold text-[#001F3F]">{user.name}</h2>
            <p className="text-gray-500 text-sm mb-6">{user.role === 'admin' ? 'Administrador' : 'Vendedor Verificado'}</p>
            
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-[#FF851B]" />
                <span>{user.city || 'Luanda'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Phone className="w-4 h-4 text-[#FF851B]" />
                <span>{user.phone || 'Não informado'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Mail className="w-4 h-4 text-[#FF851B]" />
                <span className="truncate">{user.email}</span>
              </div>
            </div>

            <button className="w-full mt-8 py-3 border-2 border-gray-100 rounded-xl font-bold text-gray-600 hover:border-[#FF851B] hover:text-[#FF851B] transition-all flex items-center justify-center gap-2">
              <Settings className="w-4 h-4" />
              Editar Perfil
            </button>
          </div>

          <nav className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 space-y-1">
            {[
              { id: 'ads', label: 'Meus Anúncios', icon: ShoppingBag },
              { id: 'favorites', label: 'Favoritos', icon: Heart },
              { id: 'payments', label: 'Pagamentos', icon: CreditCard },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeTab === item.id ? 'bg-orange-50 text-[#FF851B]' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4" />
              </button>
            ))}
            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Sair da Conta</span>
            </button>
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 min-h-[600px]">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-bold text-[#001F3F]">
                {activeTab === 'ads' && 'Meus Anúncios'}
                {activeTab === 'favorites' && 'Anúncios Favoritos'}
                {activeTab === 'payments' && 'Histórico de Pagamentos'}
              </h3>
              {activeTab === 'ads' && (
                <Link to="/post-ad" className="bg-[#FF851B] text-white px-6 py-2 rounded-xl font-bold hover:bg-[#e67616] transition-colors">
                  Novo Anúncio
                </Link>
              )}
            </div>

            {loading ? (
              <div className="text-center py-20 text-gray-400">Carregando...</div>
            ) : activeTab === 'ads' ? (
              ads.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-500">Você ainda não publicou nenhum anúncio.</p>
                  <Link to="/post-ad" className="text-[#FF851B] font-bold mt-2 inline-block">Começar a vender agora</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {ads.map(ad => <AdCard key={ad.id} ad={ad} />)}
                </div>
              )
            ) : activeTab === 'payments' ? (
              <div className="space-y-4">
                <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100">
                  <p className="text-orange-800 text-sm">
                    Aqui você pode ver o histórico de pagamentos para destaques de anúncios.
                  </p>
                </div>
                <div className="text-center py-20 text-gray-400">Nenhum pagamento registrado.</div>
              </div>
            ) : (
              <div className="text-center py-20 text-gray-400">Nenhum favorito ainda.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
