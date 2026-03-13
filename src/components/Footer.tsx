import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, ChevronRight } from 'lucide-react';
import Logo from './Logo';

const Footer: React.FC = () => {
  const { user } = useAuth();

  return (
    <footer className="bg-[#001F3F] text-white pt-24 pb-12 mt-auto border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FF851B] via-transparent to-[#FF851B] opacity-20"></div>
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          <div className="lg:col-span-1">
            <Link to="/" className="block mb-8 bg-white p-4 rounded-2xl inline-block">
              <Logo className="h-10 w-auto" />
            </Link>
            <p className="text-sm text-white/50 leading-relaxed mb-8 font-medium">
              Líder em classificados em Angola. Transformamos a forma como os angolanos compram e vendem online, com foco em segurança, rapidez e transparência.
            </p>
            <div className="flex items-center gap-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-[#FF851B] hover:border-[#FF851B] transition-all cursor-pointer group">
                  <div className="w-4 h-4 bg-white/40 group-hover:bg-white rounded-sm"></div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#FF851B] mb-8">Navegação</h4>
            <ul className="space-y-4 text-sm font-bold text-white/60">
              <li><Link to="/" className="hover:text-white transition-colors">Início</Link></li>
              <li><Link to="/map" className="hover:text-white transition-colors">Mapa de Anúncios</Link></li>
              <li><Link to="/my-library" className="hover:text-white transition-colors">Minha Biblioteca</Link></li>
              <li><Link to="/post-ad" className="hover:text-white transition-colors">Publicar Anúncio</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#FF851B] mb-8">Suporte</h4>
            <ul className="space-y-4 text-sm font-bold text-white/60">
              <li><a href="#" className="hover:text-white transition-colors">Centro de Ajuda</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Segurança Online</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Termos e Condições</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Política de Privacidade</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#FF851B] mb-8">Newsletter</h4>
            <p className="text-sm text-white/50 mb-6 font-medium">Receba as melhores ofertas diretamente no seu email.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="Seu email" 
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#FF851B] transition-all flex-grow"
              />
              <button className="bg-white text-[#001F3F] p-3 rounded-xl hover:bg-[#FF851B] hover:text-white transition-all">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-8">
            <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">© 2026 EduVendas AO - Luanda, Angola</p>
            <div className="hidden md:flex items-center gap-4">
              <span className="w-1 h-1 bg-white/10 rounded-full"></span>
              <p className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Feito com ❤️ para Angola</p>
            </div>
          </div>
          
          {user?.role === 'admin' && (
            <Link 
              to="/admin" 
              className="flex items-center gap-3 bg-white/5 border border-white/10 px-6 py-3 rounded-2xl text-[10px] font-black text-white/40 hover:text-[#FF851B] hover:border-[#FF851B]/30 transition-all uppercase tracking-[0.2em]"
            >
              <Shield className="w-4 h-4" />
              Acesso Administrativo
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
