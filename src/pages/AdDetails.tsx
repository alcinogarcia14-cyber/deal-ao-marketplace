import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Ad, User } from '../types';
import { useAuth } from '../context/AuthContext';
import { MapPin, Clock, Eye, MessageSquare, Phone, Share2, Heart, ShieldCheck, ChevronLeft, ChevronRight, Play, Book, GraduationCap, Download, Lock, Code, Music } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';

import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';

const customIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const AdDetails: React.FC = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [ad, setAd] = useState<Ad | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    const fetchAd = async () => {
      try {
        const res = await fetch(`/api/ads/${id}`);
        const data = await res.json();
        if (res.ok) setAd(data);

        // Check if user has purchased this product
        if (user && token) {
          const libraryRes = await fetch('/api/my-library', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const libraryData = await libraryRes.json();
          if (libraryData.some((p: any) => p.id === parseInt(id!))) {
            setHasPurchased(true);
          }
        }
      } catch (err) {
        console.error('Error fetching ad:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAd();
  }, [id, user, token]);

  if (loading) return <div className="p-8 text-center">Carregando conteúdo...</div>;
  if (!ad) return <div className="p-8 text-center text-red-500">Conteúdo não encontrado.</div>;

  const handlePurchase = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!confirm(`Deseja comprar "${ad?.title}" por Kz ${ad?.price.toLocaleString()}?`)) return;

    setPurchasing(true);
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ad_id: ad?.id, amount: ad?.price })
      });
      if (res.ok) {
        setHasPurchased(true);
        alert('Compra realizada com sucesso! O conteúdo já está disponível na sua biblioteca.');
      }
    } catch (err) {
      console.error('Error purchasing:', err);
    } finally {
      setPurchasing(false);
    }
  };

  const handleContact = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/chat?adId=${ad.id}&userId=${ad.user_id}`);
  };

  const TypeIcon = ad.type === 'video' ? Play : ad.type === 'course' ? GraduationCap : ad.type === 'software' ? Code : ad.type === 'audio' ? Music : Book;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Images and Description */}
        <div className="lg:col-span-2 space-y-10">
          {/* Image Gallery */}
          <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-900/5 border border-gray-100 relative group">
            <div className="aspect-[16/10] relative overflow-hidden bg-gray-50">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImage}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  src={ad.images?.[currentImage] || `https://picsum.photos/seed/${ad.id}/1200/800`}
                  alt={ad.title}
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              
              {ad.images && ad.images.length > 1 && (
                <>
                  <button 
                    onClick={() => setCurrentImage(prev => (prev > 0 ? prev - 1 : ad.images!.length - 1))}
                    className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-white active:scale-95"
                  >
                    <ChevronLeft className="w-6 h-6 text-[#001F3F]" />
                  </button>
                  <button 
                    onClick={() => setCurrentImage(prev => (prev < ad.images!.length - 1 ? prev + 1 : 0))}
                    className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-white active:scale-95"
                  >
                    <ChevronRight className="w-6 h-6 text-[#001F3F]" />
                  </button>
                </>
              )}
            </div>
            
            {ad.images && ad.images.length > 1 && (
              <div className="p-6 flex gap-4 overflow-x-auto bg-gray-50/50">
                {ad.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setCurrentImage(idx)}
                    className={`w-24 h-20 rounded-2xl overflow-hidden border-4 transition-all flex-shrink-0 shadow-sm ${currentImage === idx ? 'border-[#FF851B] scale-105 shadow-orange-500/20' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white rounded-[2.5rem] p-12 shadow-2xl shadow-blue-900/5 border border-gray-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1 h-8 bg-[#FF851B] rounded-full"></div>
              <h2 className="text-3xl font-black text-[#001F3F] tracking-tighter">Detalhes do Anúncio</h2>
            </div>
            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed text-lg font-medium">
              {ad.description}
            </p>
            
            <div className="mt-12 pt-12 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Publicado em</span>
                <div className="flex items-center gap-2 text-[#001F3F] font-bold">
                  <Clock className="w-4 h-4 text-[#FF851B]" />
                  <span>{formatDistanceToNow(new Date(ad.created_at), { addSuffix: true, locale: ptBR })}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Visualizações</span>
                <div className="flex items-center gap-2 text-[#001F3F] font-bold">
                  <Eye className="w-4 h-4 text-[#FF851B]" />
                  <span>{ad.views} visualizações</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Status</span>
                <div className="flex items-center gap-2 text-green-600 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verificado</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Price and Seller */}
        <div className="space-y-8">
          {/* Price Card */}
          <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-blue-900/5 border border-gray-100 sticky top-28">
            <div className="mb-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <div className="bg-orange-50 text-[#FF851B] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest inline-block">
                  {ad.category_name}
                </div>
                {ad.is_afilhado && (
                  <div className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    Afilhado
                  </div>
                )}
              </div>
              <h1 className="text-4xl font-black text-[#001F3F] mb-4 tracking-tighter leading-tight">{ad.title}</h1>
                <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Acesso Vitalício</span>
                </div>
            </div>

            <div className="mb-10">
              <p className="text-5xl font-black text-[#001F3F] tracking-tighter">
                {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(ad.price).replace('AOA', 'Kz')}
              </p>
            </div>
            
            <div className="space-y-4">
              {hasPurchased ? (
                <div className="space-y-4">
                  <div className="bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-6 text-center">
                    <p className="text-emerald-600 font-black text-sm uppercase tracking-widest mb-4">Você já possui este conteúdo</p>
                    <a 
                      href={ad.content_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full bg-emerald-500 text-white py-5 rounded-2xl font-black text-lg hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 active:scale-95"
                    >
                      <Download className="w-6 h-6" />
                      Aceder ao Conteúdo
                    </a>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={handlePurchase}
                  disabled={purchasing}
                  className="w-full bg-[#FF851B] text-white py-5 rounded-2xl font-black text-lg hover:bg-[#e67616] transition-all shadow-xl shadow-orange-500/20 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                >
                  <Lock className="w-6 h-6" />
                  {purchasing ? 'Processando...' : 'Comprar Agora'}
                </button>
              )}
              
              <button 
                onClick={handleContact}
                className="w-full bg-[#001F3F] hover:bg-[#002d5c] shadow-blue-900/20 text-white py-5 rounded-2xl font-black text-lg transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95"
              >
                <MessageSquare className="w-6 h-6" />
                Falar com o Vendedor
              </button>
            </div>
            
            <div className="flex gap-4 mt-8 pt-8 border-t border-gray-50">
              <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 rounded-xl text-xs font-bold text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all active:scale-95">
                <Heart className="w-4 h-4" />
                Favoritar
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 rounded-xl text-xs font-bold text-gray-500 hover:bg-blue-50 hover:text-blue-500 transition-all active:scale-95">
                <Share2 className="w-4 h-4" />
                Partilhar
              </button>
            </div>

            {/* Seller Info Mini */}
            <div className="mt-10 pt-10 border-t border-gray-50">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-[#001F3F] rounded-2xl flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-blue-900/20">
                  {ad.user_name[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-black text-[#001F3F] text-xl tracking-tight">{ad.user_name}</p>
                    {ad.user_verified && (
                      <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center" title="Vendedor Verificado">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Membro desde {new Date(ad.user_joined!).getFullYear()}</p>
                </div>
              </div>
              <Link to={`/seller/${ad.user_id}`} className="block text-center py-4 bg-gray-50 rounded-2xl font-black text-sm text-[#001F3F] hover:bg-[#001F3F] hover:text-white transition-all">
                Ver Perfil do Vendedor
              </Link>
            </div>

            {/* Safety Tips */}
            <div className="mt-8 bg-orange-50 rounded-3xl p-8 border border-orange-100">
              <h4 className="font-black text-[#FF851B] text-xs uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                Segurança
              </h4>
              <ul className="text-xs text-orange-900/60 space-y-3 font-bold">
                <li className="flex gap-2"><span>•</span> Encontre o vendedor em local público.</li>
                <li className="flex gap-2"><span>•</span> Verifique o item antes de pagar.</li>
                <li className="flex gap-2"><span>•</span> Não envie dinheiro adiantado.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdDetails;
