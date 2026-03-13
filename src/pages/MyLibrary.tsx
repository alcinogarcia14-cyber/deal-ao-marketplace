import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Purchase } from '../types';
import { Book, Play, GraduationCap, Download, Clock, Search, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const MyLibrary: React.FC = () => {
  const { user, token } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLibrary = async () => {
      try {
        const res = await fetch('/api/my-library', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setPurchases(data);
      } catch (err) {
        console.error('Error fetching library:', err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchLibrary();
  }, [token]);

  const filteredPurchases = purchases.filter(p => 
    p.ad_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-12 text-center font-black text-[#001F3F] animate-pulse">Acedendo à sua biblioteca digital...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-[#001F3F] tracking-tighter mb-2">Minha Biblioteca</h1>
          <p className="text-gray-500 font-medium">Todos os seus cursos, eBooks e conteúdos digitais em um só lugar.</p>
        </div>
        
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input 
            type="text"
            placeholder="Pesquisar na minha biblioteca..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-[#FF851B] outline-none font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredPurchases.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-20 text-center border border-gray-100 shadow-xl shadow-blue-900/5">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8">
            <Book className="w-12 h-12 text-gray-300" />
          </div>
          <h2 className="text-2xl font-black text-[#001F3F] mb-4">Sua biblioteca está vazia</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">Explore nossa plataforma e comece a aprender hoje mesmo com os melhores conteúdos digitais de Angola.</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-[#FF851B] text-white px-8 py-4 rounded-2xl font-black hover:bg-[#e67616] transition-all shadow-lg shadow-orange-500/20">
            Explorar Conteúdos
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPurchases.map((purchase) => (
            <motion.div 
              key={purchase.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-xl shadow-blue-900/5 group hover:shadow-2xl hover:shadow-blue-900/10 transition-all"
            >
              <div className="aspect-video relative overflow-hidden">
                <img 
                  src={purchase.ad_thumbnail || `https://picsum.photos/seed/${purchase.ad_id}/600/400`} 
                  alt={purchase.ad_title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors"></div>
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-xl shadow-lg">
                  {purchase.type === 'video' ? <Play className="w-5 h-5 text-[#FF851B]" /> : 
                   purchase.type === 'course' ? <GraduationCap className="w-5 h-5 text-[#FF851B]" /> : 
                   <Book className="w-5 h-5 text-[#FF851B]" />}
                </div>
              </div>
              
              <div className="p-8">
                <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">
                  <Clock className="w-3 h-3" />
                  <span>Adquirido em {new Date(purchase.created_at).toLocaleDateString('pt-AO')}</span>
                </div>
                
                <h3 className="text-xl font-black text-[#001F3F] mb-6 line-clamp-2 leading-tight group-hover:text-[#FF851B] transition-colors">
                  {purchase.ad_title}
                </h3>
                
                <div className="flex gap-3">
                  <Link 
                    to={`/ad/${purchase.ad_id}`}
                    className="flex-1 bg-gray-50 text-[#001F3F] py-4 rounded-xl font-black text-sm text-center hover:bg-gray-100 transition-all"
                  >
                    Ver Detalhes
                  </Link>
                  <a 
                    href={purchase.content_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-[#001F3F] text-white py-4 rounded-xl font-black text-sm text-center hover:bg-[#002d5c] transition-all flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Aceder
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLibrary;
