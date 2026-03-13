import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Ad, Category } from '../types';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Navigation, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

// Fix for default marker icon in Leaflet with React
const customIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const MapExplorer: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<[number, number]>([-8.8383, 13.2344]); // Default Luanda
  const [radius, setRadius] = useState(10); // km
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Get user location if possible
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }

    fetchCategories();
  }, []);

  useEffect(() => {
    fetchAds();
  }, [userLocation, radius, selectedCategory]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchAds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        lat: userLocation[0].toString(),
        lng: userLocation[1].toString(),
        radius: radius.toString(),
      });
      if (selectedCategory) params.append('category', selectedCategory);
      if (search) params.append('search', search);

      const res = await fetch(`/api/ads?${params.toString()}`);
      const data = await res.json();
      setAds(data);
    } catch (err) {
      console.error('Error fetching ads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAds();
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar: Filters and List */}
      <div className="w-full md:w-96 bg-white border-r border-gray-100 flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-gray-100 space-y-4">
          <h1 className="text-2xl font-bold text-[#001F3F]">Explorar Mapa</h1>
          
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Pesquisar anúncios..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF851B] outline-none text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Categoria</label>
              <select 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#FF851B]"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">Todas</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Raio (km)</label>
              <select 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-[#FF851B]"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
              >
                <option value="5">5 km</option>
                <option value="10">10 km</option>
                <option value="25">25 km</option>
                <option value="50">50 km</option>
                <option value="100">100 km</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#FF851B]" />
            </div>
          ) : ads.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <MapPin className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>Nenhum anúncio encontrado nesta área.</p>
            </div>
          ) : (
            ads.map(ad => (
              <Link 
                key={ad.id} 
                to={`/ad/${ad.id}`}
                className="block bg-white p-3 rounded-2xl border border-gray-100 hover:border-[#FF851B] transition-all group shadow-sm"
              >
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                    <img 
                      src={ad.thumbnail || `https://picsum.photos/seed/${ad.id}/200/200`} 
                      alt="" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="font-bold text-gray-900 truncate group-hover:text-[#FF851B] transition-colors">{ad.title}</h4>
                    <p className="text-[#FF851B] font-bold text-sm mt-1">
                      {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(ad.price)}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 mt-2">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{ad.location}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Map View */}
      <div className="flex-grow relative">
        <MapContainer 
          center={userLocation} 
          zoom={13} 
          className="h-full w-full"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapUpdater center={userLocation} />
          
          {ads.map(ad => ad.latitude && ad.longitude && (
            <Marker 
              key={ad.id} 
              position={[ad.latitude, ad.longitude]} 
              icon={customIcon}
            >
              <Popup className="custom-popup">
                <div className="w-48">
                  <img 
                    src={ad.thumbnail || `https://picsum.photos/seed/${ad.id}/200/150`} 
                    alt="" 
                    className="w-full h-24 object-cover rounded-lg mb-2"
                    referrerPolicy="no-referrer"
                  />
                  <h5 className="font-bold text-sm truncate">{ad.title}</h5>
                  <p className="text-[#FF851B] font-bold text-xs">
                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(ad.price)}
                  </p>
                  <Link 
                    to={`/ad/${ad.id}`}
                    className="block mt-2 text-center bg-[#001F3F] text-white text-xs py-2 rounded-lg font-bold hover:bg-[#002d5c] transition-colors"
                  >
                    Ver Detalhes
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Floating Controls */}
        <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
          <button 
            onClick={() => {
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  setUserLocation([pos.coords.latitude, pos.coords.longitude]);
                });
              }
            }}
            className="bg-white p-3 rounded-2xl shadow-xl text-[#001F3F] hover:text-[#FF851B] transition-colors"
            title="Minha Localização"
          >
            <Navigation className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper component to update map view when center changes
const MapUpdater: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
};

export default MapExplorer;
