import React from 'react';
import { Link } from 'react-router-dom';
import { Ad } from '../types';
import { Book, Play, GraduationCap, Clock, Eye, Code, Music, MapPin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface AdCardProps {
  ad: Ad;
}

const AdCard: React.FC<AdCardProps> = ({ ad }) => {
  const TypeIcon = ad.type === 'video' ? Play : ad.type === 'course' ? GraduationCap : ad.type === 'software' ? Code : ad.type === 'audio' ? Music : Book;

  return (
    <Link to={`/ad/${ad.id}`} className="bg-white rounded-3xl overflow-hidden border border-gray-100 group hover-lift professional-shadow flex flex-col h-full">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={ad.thumbnail || `https://picsum.photos/seed/${ad.id}/600/450`}
          alt={ad.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
          {ad.is_afilhado && (
            <div className="bg-emerald-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.1em] shadow-lg shadow-emerald-500/40 flex items-center gap-1.5 z-20">
              <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
              Afilhado
            </div>
          )}
          <div className="bg-white/90 backdrop-blur-md text-[#001F3F] text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.1em] shadow-lg flex items-center gap-1.5 z-20">
            <TypeIcon className="w-3 h-3" />
            {ad.type === 'video' ? 'Vídeo' : ad.type === 'course' ? 'Curso' : ad.type === 'software' ? 'Software' : ad.type === 'audio' ? 'Áudio' : 'eBook'}
          </div>
        </div>

        {ad.is_featured && (
          <div className="absolute top-4 left-4 bg-[#FF851B] text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-[0.1em] shadow-lg shadow-orange-500/40 z-20">
            Destaque
          </div>
        )}
        
        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1.5 rounded-full border border-white/20 uppercase tracking-wider">
            {ad.category_name}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center gap-2 text-[10px] text-emerald-500 font-bold uppercase tracking-widest mb-2">
          <Clock className="w-3 h-3" />
          <span>Acesso Imediato</span>
        </div>
        
        <h3 className="text-lg font-bold text-[#001F3F] line-clamp-2 mb-4 leading-tight group-hover:text-[#FF851B] transition-colors flex-grow flex items-center gap-2">
          {ad.title}
          {ad.user_verified && (
            <div className="inline-flex items-center justify-center w-5 h-5 bg-blue-500 text-white rounded-full flex-shrink-0" title="Vendedor Verificado">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
          )}
        </h3>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
          <p className="text-xl font-black text-[#001F3F] tracking-tighter">
            {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(ad.price).replace('AOA', 'Kz')}
          </p>
          <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
            <Clock className="w-3 h-3" />
            <span>{formatDistanceToNow(new Date(ad.created_at), { addSuffix: true, locale: ptBR })}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AdCard;
