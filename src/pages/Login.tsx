import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data.user, data.token);
        navigate('/');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Erro ao conectar ao servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-20 bg-gray-50/50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,#FF851B_0%,transparent_50%)] opacity-[0.03]"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 p-12 border border-gray-100 relative z-10"
      >
        <div className="text-center mb-12">
          <Link to="/" className="inline-block mb-8">
            <Logo className="h-12 w-auto" />
          </Link>
          <h2 className="text-4xl font-black text-[#001F3F] tracking-tighter mb-4">Bem-vindo</h2>
          <p className="text-gray-400 font-medium">Acesse sua conta para continuar</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3"
          >
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm font-bold">{error}</span>
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Email Corporativo</label>
            <div className="relative group">
              <Mail className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <input
                type="email"
                required
                className="w-full pl-14 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F]"
                placeholder="exemplo@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-3 ml-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Palavra-passe</label>
              <Link to="/forgot-password" name="forgot-password" id="forgot-password" className="text-[10px] font-black uppercase tracking-widest text-[#FF851B] hover:text-[#e67616]">Esqueceu?</Link>
            </div>
            <div className="relative group">
              <Lock className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <input
                type="password"
                required
                className="w-full pl-14 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F]"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#001F3F] text-white py-5 rounded-2xl font-black text-lg hover:bg-[#002d5c] transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-900/20 disabled:opacity-70 active:scale-95"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Entrar na Conta'}
          </button>
        </form>

        <div className="mt-12 text-center pt-8 border-t border-gray-50">
          <p className="text-gray-400 font-medium">
            Ainda não tem conta?{' '}
            <Link to="/register" className="text-[#FF851B] font-black hover:text-[#e67616] ml-1">Criar Agora</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
