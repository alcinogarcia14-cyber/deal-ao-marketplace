import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Search, PlusCircle, User, MessageSquare, LogOut, Menu, X, Map, BookOpen } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center gap-12">
            <Link to="/" className="flex items-center">
              <Logo className="h-12 w-auto" />
            </Link>
            
            {/* Desktop Nav Links */}
            <div className="hidden lg:flex items-center space-x-8">
              <Link to="/" className="text-sm font-semibold text-gray-600 hover:text-[#001F3F] transition-colors">Início</Link>
              <Link to="/map" className="text-sm font-semibold text-gray-600 hover:text-[#001F3F] transition-colors flex items-center gap-1.5">
                <Map className="w-4 h-4" />
                <span>Mapa</span>
              </Link>
              {user && (
                <Link to="/my-library" className="text-sm font-semibold text-gray-600 hover:text-[#001F3F] transition-colors flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  <span>Minha Biblioteca</span>
                </Link>
              )}
            </div>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-6">
            <div className="relative group">
              <input
                type="text"
                placeholder="Pesquisar..."
                className="bg-gray-50 border border-gray-100 rounded-2xl py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-[#FF851B]/20 focus:border-[#FF851B] w-64 text-sm transition-all"
              />
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400 group-focus-within:text-[#FF851B] transition-colors" />
            </div>

            {user ? (
              <div className="flex items-center space-x-6">
                <Link to="/chat" className="text-gray-500 hover:text-[#001F3F] transition-colors relative">
                  <MessageSquare className="w-6 h-6" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </Link>
                <Link to="/profile" className="flex items-center gap-2 group">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-[#001F3F] font-bold group-hover:bg-[#001F3F] group-hover:text-white transition-all">
                    {user.name.charAt(0)}
                  </div>
                </Link>
                <Link to="/post-ad" className="bg-[#FF851B] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#e67616] transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2">
                  <PlusCircle className="w-5 h-5" />
                  <span>Vender</span>
                </Link>
                <button onClick={logout} className="text-gray-400 hover:text-red-500 transition-colors">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-sm font-bold text-[#001F3F] hover:text-[#FF851B] transition-colors">Entrar</Link>
                <Link to="/register" className="bg-[#001F3F] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#002d5c] transition-all shadow-lg shadow-blue-900/10">
                  Criar Conta
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-[#001F3F] p-2 bg-gray-50 rounded-xl">
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-8 space-y-6 animate-in slide-in-from-top duration-300">
          <Link to="/" className="block text-lg font-bold text-[#001F3F]">Início</Link>
          <Link to="/map" className="block text-lg font-bold text-[#001F3F]">Mapa</Link>
          {user ? (
            <>
              <Link to="/my-library" className="block text-lg font-bold text-[#001F3F]">Minha Biblioteca</Link>
              <Link to="/chat" className="block text-lg font-bold text-[#001F3F]">Mensagens</Link>
              <Link to="/profile" className="block text-lg font-bold text-[#001F3F]">Perfil</Link>
              <Link to="/post-ad" className="block py-4 bg-[#FF851B] text-white text-center rounded-2xl font-bold">Vender Agora</Link>
              <button onClick={logout} className="block w-full text-left text-lg font-bold text-red-500">Sair</button>
            </>
          ) : (
            <div className="space-y-4">
              <Link to="/login" className="block py-4 border border-gray-100 text-center rounded-2xl font-bold">Entrar</Link>
              <Link to="/register" className="block py-4 bg-[#001F3F] text-white text-center rounded-2xl font-bold">Criar Conta</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
