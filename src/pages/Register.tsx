import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { User, Mail, Phone, Lock, MapPin, Loader2, AlertCircle } from 'lucide-react';
import Logo from '../components/Logo';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    city: 'Luanda'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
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
        className="max-w-xl w-full bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/5 p-12 border border-gray-100 relative z-10"
      >
        <div className="text-center mb-12">
          <Link to="/" className="inline-block mb-8">
            <Logo className="h-12 w-auto" />
          </Link>
          <h2 className="text-4xl font-black text-[#001F3F] tracking-tighter mb-4">Criar Conta</h2>
          <p className="text-gray-400 font-medium">Junte-se à maior comunidade de Angola</p>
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

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Nome Completo</label>
            <div className="relative group">
              <User className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <input
                type="text"
                required
                className="w-full pl-14 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F]"
                placeholder="Seu nome completo"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Email</label>
            <div className="relative group">
              <Mail className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <input
                type="email"
                required
                className="w-full pl-14 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F]"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Telefone</label>
            <div className="relative group">
              <Phone className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <input
                type="tel"
                required
                className="w-full pl-14 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F]"
                placeholder="9xx xxx xxx"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Cidade</label>
            <div className="relative group">
              <MapPin className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <select
                className="w-full pl-14 pr-10 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F] appearance-none cursor-pointer"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              >
                <option value="Luanda">Luanda</option>
                <option value="Benguela">Benguela</option>
                <option value="Huambo">Huambo</option>
                <option value="Lubango">Lubango</option>
                <option value="Lobito">Lobito</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 ml-1">Palavra-passe</label>
            <div className="relative group">
              <Lock className="absolute left-5 top-4.5 text-gray-400 w-5 h-5 group-focus-within:text-[#FF851B] transition-colors" />
              <input
                type="password"
                required
                className="w-full pl-14 pr-6 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-[#FF851B]/10 focus:border-[#FF851B] outline-none transition-all font-medium text-[#001F3F]"
                placeholder="Mínimo 6 caracteres"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
          </div>

          <div className="md:col-span-2 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#001F3F] text-white py-5 rounded-2xl font-black text-lg hover:bg-[#002d5c] transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-900/20 disabled:opacity-70 active:scale-95"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Criar Minha Conta'}
            </button>
          </div>
        </form>

        <div className="mt-12 text-center pt-8 border-t border-gray-50">
          <p className="text-gray-400 font-medium">
            Já tem uma conta?{' '}
            <Link to="/login" className="text-[#FF851B] font-black hover:text-[#e67616] ml-1">Entrar Agora</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
