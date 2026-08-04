import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function AddKosModal({ isOpen, onClose, selectedCoords, user, onKosAdded }) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const [facilities, setFacilities] = useState([]);
  const [facilityInput, setFacilityInput] = useState('');

  if (!isOpen) return null;

  const handleAddFacility = (e) => {
    e.preventDefault();
    if (facilityInput.trim() !== '') {
      setFacilities([...facilities, facilityInput.trim()]);
      setFacilityInput('');
    }
  };

  const handleRemoveFacility = (indexToRemove) => {
    setFacilities(facilities.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = null;

      if (photo) {
        const fileExt = photo.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage.from('kos_images').upload(filePath, photo);
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage.from('kos_images').getPublicUrl(filePath);
        imageUrl = publicUrlData.publicUrl;
      }

      const { error } = await supabase.from('kos_listings').insert([{
        owner_id: user.id,
        title,
        price: parseFloat(price),
        phone,
        address,
        description,
        latitude: selectedCoords.lat,
        longitude: selectedCoords.lng, 
        image_url: imageUrl,
        facilities: facilities
      }]);

      if (error) throw error;
      
      onKosAdded();
      onClose();
    } catch (err) {
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200/80 rounded-3xl max-w-xl w-full p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Header Modal */}
        <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Tambah Properti Kos</h2>
            <p className="text-xs text-slate-500 mt-1">Lengkapi data properti untuk dipublikasikan ke peta</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 h-8 w-8 rounded-full flex items-center justify-center transition"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Nama Kos</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              placeholder="Contoh: Kos Exclusive Menteng Raya"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Harga / Bulan (Rp)</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                placeholder="1200000"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">WhatsApp</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
                placeholder="08123456789"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Alamat Lengkap</label>
            <textarea
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition resize-none"
              placeholder="Jl. Yos Sudarso No. 12, Jekan Raya"
            />
          </div>

          {/* Dynamic Facility Manager */}
          <div className="bg-slate-50 p-4 border border-slate-200/80 rounded-2xl">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Fasilitas Kos</label>
            <div className="flex gap-2 mb-3">
              <input 
                type="text" 
                value={facilityInput} 
                onChange={(e) => setFacilityInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFacility(e);
                  }
                }}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 outline-none transition" 
                placeholder="Tambah fasilitas (misal: AC, WiFi, Kasur) lalu tekan enter" 
              />
              <button 
                type="button" 
                onClick={handleAddFacility}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-bold px-4 py-2 rounded-xl text-xs transition"
              >
                + Tambah
              </button>
            </div>
            
            <div className="flex flex-wrap gap-1.5">
              {facilities.length === 0 && (
                <span className="text-[11px] text-slate-400 italic">Belum ada fasilitas.</span>
              )}
              {facilities.map((fac, idx) => (
                <div key={idx} className="bg-white border border-slate-200 text-slate-700 text-xs px-3 py-1 rounded-lg flex items-center gap-2 shadow-2xs">
                  <span>{fac}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFacility(idx)}
                    className="text-slate-400 hover:text-red-500 font-bold text-xs"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Foto Utama Kos</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
            />
          </div>

          <div className="pt-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-2xl transition-all text-xs uppercase tracking-wider shadow-md shadow-indigo-600/20 disabled:opacity-50 active:scale-[0.98] cursor-pointer"
            >
              {loading ? 'Memproses Data...' : 'Publikasikan Sekarang'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}