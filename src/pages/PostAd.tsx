import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Category } from '../types';
import { Camera, MapPin, Tag, FileText, DollarSign, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';

const customIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const LocationPicker: React.FC<{ onLocationSelect: (lat: number, lng: number) => void, initialPos?: [number, number] }> = ({ onLocationSelect, initialPos }) => {
  const [position, setPosition] = useState<[number, number] | null>(initialPos || null);

  const MapEvents = () => {
    useMapEvents({
      click(e) {
        setPosition([e.latlng.lat, e.latlng.lng]);
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      },
    });
    return position ? <Marker position={position} icon={customIcon} /> : null;
  };

  return (
    <div className="h-64 rounded-xl overflow-hidden border border-gray-200">
      <MapContainer center={initialPos || [-8.8383, 13.2344]} zoom={12} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapEvents />
      </MapContainer>
    </div>
  );
};

const PostAd: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category_id: '',
    type: 'ebook',
    content_url: '',
    preview_url: '',
    location: user?.city || 'Luanda',
    latitude: -8.8383,
    longitude: 13.2344,
    images: [] as string[]
  });

  useEffect(() => {
    if (!user) navigate('/login');
    
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(data));
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          category_id: parseInt(formData.category_id)
        }),
      });
      
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => navigate(`/ad/${data.id}`), 2000);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Erro ao publicar anúncio');
    } finally {
      setLoading(false);
    }
  };

  const handleImageAdd = () => {
    const url = prompt('Cole a URL da imagem (simulação de upload):');
    if (url) {
      setFormData({ ...formData, images: [...formData.images, url] });
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-3xl shadow-xl text-center max-w-md w-full"
        >
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-[#001F3F] mb-4">Anúncio Publicado!</h2>
          <p className="text-gray-500">Seu anúncio foi publicado com sucesso e já está visível para milhares de compradores.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-[#001F3F]">O que você quer vender?</h1>
        <p className="text-gray-500 mt-2">Preencha os detalhes abaixo para publicar seu anúncio.</p>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Images */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-[#001F3F] mb-6 flex items-center gap-2">
            <Camera className="w-5 h-5" /> Fotos do Produto
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {formData.images.map((img, idx) => (
              <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-gray-100 relative group">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => setFormData({ ...formData, images: formData.images.filter((_, i) => i !== idx) })}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <AlertCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
            {formData.images.length < 5 && (
              <button 
                type="button"
                onClick={handleImageAdd}
                className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-[#FF851B] hover:text-[#FF851B] transition-all"
              >
                <Camera className="w-8 h-8 mb-2" />
                <span className="text-xs font-medium">Adicionar Foto</span>
              </button>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-4">Adicione até 5 fotos. Formatos aceitos: JPG, PNG.</p>
        </section>

        {/* Details */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h3 className="text-lg font-bold text-[#001F3F] mb-6 flex items-center gap-2">
            <FileText className="w-5 h-5" /> Detalhes do Anúncio
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Título do Anúncio</label>
              <input 
                type="text"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none"
                placeholder="Ex: Curso de Marketing Digital Completo"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Categoria</label>
              <select 
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none appearance-none"
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              >
                <option value="">Selecionar Categoria</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Preço (AOA)</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                <input 
                  type="number"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Produto</label>
              <select 
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none appearance-none"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="ebook">eBook (PDF/EPUB)</option>
                <option value="video">Vídeo Aula</option>
                <option value="course">Curso Completo</option>
                <option value="software">Software / Template</option>
                <option value="audio">Áudio / Música</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">URL do Conteúdo (Privado)</label>
              <input 
                type="url"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none"
                placeholder="https://exemplo.com/seu-arquivo-privado"
                value={formData.content_url}
                onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
              />
              <p className="text-[10px] text-gray-400 mt-1 uppercase font-black tracking-widest">Este link só será visível para quem comprar o produto.</p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">URL de Preview (Opcional)</label>
              <input 
                type="url"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none"
                placeholder="https://youtube.com/watch?v=preview"
                value={formData.preview_url}
                onChange={(e) => setFormData({ ...formData, preview_url: e.target.value })}
              />
              <p className="text-[10px] text-gray-400 mt-1 uppercase font-black tracking-widest">Um vídeo ou amostra grátis para atrair compradores.</p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Descrição Detalhada</label>
              <textarea 
                required
                rows={5}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none resize-none"
                placeholder="Descreva o conteúdo do produto, o que o aluno vai aprender, formato do arquivo..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Localização</label>
              <div className="relative mb-4">
                <MapPin className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                <select 
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none appearance-none"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                >
                  <option value="Luanda">Luanda</option>
                  <option value="Benguela">Benguela</option>
                  <option value="Huambo">Huambo</option>
                  <option value="Lubango">Lubango</option>
                </select>
              </div>
              <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Selecione o local exato no mapa</label>
              <LocationPicker 
                onLocationSelect={(lat, lng) => setFormData({ ...formData, latitude: lat, longitude: lng })}
                initialPos={[formData.latitude, formData.longitude]}
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-4">
          <button 
            type="button"
            onClick={() => navigate(-1)}
            className="px-8 py-4 font-bold text-gray-500 hover:text-gray-700"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            disabled={loading}
            className="bg-[#FF851B] text-white px-12 py-4 rounded-2xl font-bold hover:bg-[#e67616] transition-all shadow-xl shadow-orange-100 flex items-center gap-2 disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Publicar Agora'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostAd;
