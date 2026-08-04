import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const PALANGKARAYA_CENTER = [-2.2096, 113.9145];

function LocationPicker({ isSelecting, onSelectLocation, tempCoords }) {
  useMapEvents({
    click(e) {
      if (isSelecting) onSelectLocation(e.latlng);
    },
  });
  return tempCoords ? <Marker position={[tempCoords.lat, tempCoords.lng]} /> : null;
}

export default function MapView({ kosListings, isSelectingPoint, onSelectLocation, tempCoords }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredKos = kosListings.filter(
    (kos) =>
      kos.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kos.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full h-full relative bg-slate-100">
      {/* Floating Glassmorphism Search Bar - Pojok Kanan Atas */}
      <div className="absolute top-5 right-5 z-[1000] w-72 md:w-80">
        <div className="bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-2xl p-2 shadow-xl shadow-slate-900/5 flex items-center gap-2">
          <svg className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari area atau nama kos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-xs font-medium focus:outline-none"
          />
          <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 text-[11px] font-bold px-2.5 py-1 rounded-xl">
            {filteredKos.length}
          </span>
        </div>
      </div>

      {/* Banner Panduan Penetapan Lokasi */}
      {isSelectingPoint && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 z-[1000] bg-slate-900 text-white px-5 py-2.5 rounded-full shadow-2xl text-xs font-semibold flex items-center gap-2 animate-bounce border border-slate-700">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Klik lokasi kos di peta Palangkaraya</span>
        </div>
      )}

      <MapContainer center={PALANGKARAYA_CENTER} zoom={13} scrollWheelZoom={true} className="w-full h-full z-10">
        {/* Carto Voyager Tile (Peta Bersih & Netral Bertaraf Internasional) */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">Carto</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <LocationPicker isSelecting={isSelectingPoint} onSelectLocation={onSelectLocation} tempCoords={tempCoords} />

        {filteredKos.map((kos) => (
          <Marker key={kos.id} position={[kos.latitude, kos.longitude]}>
            <Popup>
              <div className="w-[280px] text-left font-sans">
                {/* Header Foto */}
                {kos.image_url ? (
                  <div className="w-full h-36 overflow-hidden relative">
                    <img src={kos.image_url} alt={kos.title} className="w-full h-full object-cover" />
                    <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      Terverifikasi
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-28 bg-slate-100 flex items-center justify-center text-xs text-slate-400 font-medium">
                    Tidak Ada Foto
                  </div>
                )}
                
                {/* Detail Konten */}
                <div className="p-4">
                  <h3 className="font-bold text-sm text-slate-900 mb-0.5 line-clamp-1">{kos.title}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-indigo-600 font-extrabold text-base">
                      Rp {Number(kos.price).toLocaleString('id-ID')}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">/ bulan</span>
                  </div>
                  
                  <p className="text-xs text-slate-500 mb-3 line-clamp-2 leading-relaxed">
                    {kos.address}
                  </p>

                  {/* Badges Fasilitas */}
                  {kos.facilities && kos.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {kos.facilities.slice(0, 3).map((fac, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                          {fac}
                        </span>
                      ))}
                      {kos.facilities.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-medium self-center">+ More</span>
                      )}
                    </div>
                  )}

                  {/* Tombol Kontak WhatsApp */}
                  <a
                    href={`https://wa.me/${kos.phone.replace(/^0/, '62')}?text=Halo,%20saya%20tertarik%20dengan%20${encodeURIComponent(kos.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-xl text-xs transition shadow-sm"
                  >
                    Hubungi Pemilik
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}