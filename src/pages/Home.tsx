import React, { useEffect, useState } from 'react';
import { Ad, Category } from '../types';
import AdCard from '../components/AdCard';
import { Search, MapPin, ChevronRight, TrendingUp, Star, PlusCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [adsRes, catsRes] = await Promise.all([
          fetch('/api/ads'),
          fetch('/api/categories')
        ]);
        const adsData = await adsRes.json();
        const catsData = await catsRes.json();
        setAds(adsData);
        setCategories(catsData);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const afilhadoAds = ads.filter(ad => ad.is_afilhado);
  const featuredAds = ads.filter(ad => ad.is_featured && !ad.is_afilhado);
  const recentAds = ads.filter(ad => !ad.is_featured && !ad.is_afilhado);

  return (
    <div className="pb-24 bg-[#F8F9FA]">
      {/* Hero Section */}
      <section className="relative bg-[#001F3F] overflow-hidden py-24 lg:py-40">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#FF851B_0%,transparent_70%)] opacity-10"></div>
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#FF851B]/5 rounded-full blur-[120px]"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-5 py-2 bg-white/5 backdrop-blur-md rounded-full text-[#FF851B] text-[10px] font-black uppercase tracking-[0.2em] mb-8 border border-white/10"
            >
              <div className="w-2 h-2 bg-[#FF851B] rounded-full animate-pulse"></div>
              Vendas de produtos digitais
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl md:text-8xl font-black text-white mb-8 leading-[0.9] tracking-tighter"
            >
              Compre e Venda <br />
              com <span className="text-[#FF851B]">Confiança</span>.
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-white/50 text-xl md:text-2xl mb-16 max-w-3xl mx-auto font-medium leading-relaxed"
            >
              A plataforma líder em Angola para negócios seguros, rápidos e transparentes. <br className="hidden md:block" />
              Encontre tudo o que precisa, de cursos em vídeo a eBooks e conteúdos digitais.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-4 rounded-[2.5rem] shadow-2xl shadow-black/20 flex flex-col lg:flex-row gap-4 max-w-5xl mx-auto border border-white/20"
            >
              <div className="flex-grow relative group">
                <Search className="absolute left-6 top-5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
                <input 
                  type="text" 
                  placeholder="O que você está procurando?"
                  className="w-full pl-16 pr-6 py-5 text-gray-900 focus:outline-none rounded-3xl bg-gray-50/50 border border-transparent focus:border-gray-100 transition-all font-bold text-lg"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="lg:w-72 relative group">
                <MapPin className="absolute left-6 top-5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
                <select className="w-full pl-16 pr-12 py-5 text-gray-900 focus:outline-none bg-gray-50/50 border border-transparent focus:border-gray-100 rounded-3xl appearance-none font-bold text-lg cursor-pointer">
                  <option>Toda Angola</option>
                  <option>Luanda</option>
                  <option>Benguela</option>
                  <option>Huambo</option>
                  <option>Lubango</option>
                  <option>Cabinda</option>
                </select>
                <ChevronRight className="absolute right-6 top-6 w-4 h-4 text-gray-400 rotate-90" />
              </div>
              <button className="bg-[#FF851B] text-white px-12 py-5 rounded-3xl font-black text-lg hover:bg-[#e67616] transition-all shadow-xl shadow-orange-500/30 active:scale-95 uppercase tracking-wider">
                Pesquisar
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 -mt-16 relative z-20">
        <div className="bg-white rounded-[3rem] shadow-2xl shadow-blue-900/5 p-10 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-8 border border-gray-50">
          {categories.map((cat, idx) => (
            <motion.button 
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`flex flex-col items-center gap-5 p-8 rounded-[2rem] transition-all duration-500 group ${
                selectedCategory === cat.slug 
                ? 'bg-[#001F3F] text-white shadow-2xl shadow-blue-900/30 scale-105' 
                : 'hover:bg-gray-50 text-gray-600 hover:scale-105'
              }`}
            >
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-4xl transition-all duration-500 ${
                selectedCategory === cat.slug ? 'bg-white/10 rotate-12' : 'bg-gray-50 group-hover:bg-white group-hover:-rotate-12'
              }`}>
                {cat.slug === 'cursos-video' ? '🎥' : 
                 cat.slug === 'ebooks' ? '📚' : 
                 cat.slug === 'templates' ? '🎨' : 
                 cat.slug === 'software' ? '💻' : 
                 cat.slug === 'audio' ? '🎵' : 
                 cat.slug === 'design' ? '🖌️' : '📦'}
              </div>
              <span className="text-xs font-black uppercase tracking-widest">{cat.name}</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Afilhado Section (The user's specific request) */}
      {afilhadoAds.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 mt-32">
          <div className="flex items-end justify-between mb-16">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 text-emerald-500 font-black text-[10px] uppercase tracking-[0.3em] mb-4">
                <div className="w-12 h-[1px] bg-emerald-500/30"></div>
                <span>Programa Afilhado</span>
              </div>
              <h2 className="text-5xl font-black text-[#001F3F] tracking-tighter leading-none">
                Vendedores <span className="text-emerald-500">Afilhados</span>
              </h2>
              <p className="text-gray-400 mt-6 font-medium text-lg">
                Produtos de confiança selecionados pela nossa equipa com garantia de qualidade e segurança.
              </p>
            </div>
            <Link to="/search" className="hidden md:flex items-center gap-3 text-[#001F3F] font-black text-xs uppercase tracking-widest hover:text-[#FF851B] transition-colors group">
              Explorar Todos <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10">
            {afilhadoAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
          </div>
        </section>
      )}

      {/* Featured Ads */}
      {featuredAds.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 mt-32">
          <div className="flex items-end justify-between mb-16">
            <div>
              <div className="flex items-center gap-3 text-[#FF851B] font-black text-[10px] uppercase tracking-[0.3em] mb-4">
                <Star className="w-4 h-4 fill-[#FF851B]" />
                <span>Destaques Premium</span>
              </div>
              <h2 className="text-5xl font-black text-[#001F3F] tracking-tighter leading-none">Oportunidades de Ouro</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10">
            {featuredAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
          </div>
        </section>
      )}

      {/* Recent Ads */}
      <section className="max-w-7xl mx-auto px-4 mt-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <div className="flex items-center gap-2 text-[#001F3F] font-bold text-xs uppercase tracking-widest mb-2">
              <TrendingUp className="w-4 h-4" />
              <span>Novidades</span>
            </div>
            <h2 className="text-4xl font-black text-[#001F3F] tracking-tighter">Anúncios Recentes</h2>
          </div>
          <Link to="/search" className="bg-white border border-gray-100 px-6 py-3 rounded-xl text-sm font-bold text-[#001F3F] hover:bg-gray-50 transition-all flex items-center gap-2">
            Explorar mais <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {[1,2,3,4,5,6,7,8].map(i => (
              <div key={i} className="bg-white rounded-3xl h-80 animate-pulse border border-gray-100"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {recentAds.map(ad => <AdCard key={ad.id} ad={ad} />)}
          </div>
        )}
      </section>

      {/* Map Preview Section */}
      <section className="max-w-7xl mx-auto px-4 mt-32">
        <div className="bg-white rounded-[3rem] p-4 shadow-2xl shadow-blue-900/5 border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 items-center">
            <div className="p-12 lg:p-20">
              <h2 className="text-5xl font-black text-[#001F3F] mb-8 leading-tight tracking-tighter">
                Explore anúncios <br />
                pela sua <span className="text-[#FF851B]">localização</span>.
              </h2>
              <p className="text-gray-500 text-lg mb-12 leading-relaxed">
                Use o nosso mapa interativo para encontrar as melhores ofertas perto de você. Filtre por cidade, categoria e preço em tempo real.
              </p>
              <Link 
                to="/map" 
                className="inline-flex items-center gap-3 bg-[#001F3F] text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-[#002d5c] transition-all shadow-xl shadow-blue-900/20"
              >
                <MapPin className="w-6 h-6" />
                Abrir Mapa Interativo
              </Link>
            </div>
            <div className="relative h-[500px] lg:h-full min-h-[500px] bg-gray-100 rounded-[2.5rem] overflow-hidden">
              <img 
                src="https://picsum.photos/seed/map/1200/800" 
                alt="Map Preview" 
                className="w-full h-full object-cover opacity-80 grayscale hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent lg:block hidden"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 mt-32">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Anúncios Ativos', value: '15,000+' },
            { label: 'Usuários Felizes', value: '50,000+' },
            { label: 'Cidades Cobertas', value: '18' },
            { label: 'Vendas Diárias', value: '500+' },
          ].map((stat, idx) => (
            <div key={idx} className="text-center">
              <p className="text-5xl font-black text-[#001F3F] mb-2 tracking-tighter">{stat.value}</p>
              <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.2em]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 mt-32">
        <div className="relative bg-[#FF851B] rounded-[3.5rem] p-12 md:p-24 overflow-hidden shadow-2xl shadow-orange-500/30">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full -ml-20 -mb-20 blur-2xl"></div>
          
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="max-w-2xl text-center lg:text-left">
              <h2 className="text-5xl md:text-6xl font-black text-white mb-8 tracking-tighter leading-tight">
                Pronto para fazer <br />
                o seu melhor negócio?
              </h2>
              <p className="text-white/80 text-xl font-medium">
                Junte-se à maior comunidade de compra e venda de Angola. <br className="hidden md:block" />
                É grátis, seguro e leva menos de 1 minuto.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/post-ad" 
                className="bg-white text-[#FF851B] px-12 py-6 rounded-3xl font-black text-xl hover:bg-gray-50 transition-all hover:scale-105 shadow-2xl flex items-center justify-center gap-3"
              >
                <PlusCircle className="w-6 h-6" />
                Vender Agora
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
