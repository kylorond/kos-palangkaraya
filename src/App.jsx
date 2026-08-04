import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import Navbar from './components/Navbar';
import MapView from './components/MapView';
import AuthModal from './components/AuthModal';
import AddKosModal from './components/AddKosModal';

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [kosListings, setKosListings] = useState([]);
  
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSelectingMode, setIsSelectingMode] = useState(false);
  const [isAddKosModalOpen, setIsAddKosModalOpen] = useState(false);
  const [tempCoords, setTempCoords] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
      else setProfile(null);
    });

    fetchKosListings();
    return () => authListener.subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  };

  const fetchKosListings = async () => {
    const { data } = await supabase.from('kos_listings').select('*');
    if (data) setKosListings(data);
  };

  // ALUR BARU: Klik tombol pasang iklan -> Masuk mode pemilihan titik
  const handleStartSelect = () => {
    setIsSelectingMode(true);
    setTempCoords(null);
    setIsAddKosModalOpen(false);
  };

  // ALUR BARU: Setelah titik diklik di peta -> Buka form pop-up
  const handleLocationPicked = (coords) => {
    setTempCoords(coords);
    setIsSelectingMode(false);
    setIsAddKosModalOpen(true);
  };

  const handleLogout = async () => await supabase.auth.signOut();

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 overflow-hidden font-sans">
      <Navbar
        user={user}
        profile={profile}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAddKos={handleStartSelect}
        onLogout={handleLogout}
      />

      <main className="flex-1 relative w-full h-[calc(100vh-64px)]">
        <MapView
          kosListings={kosListings}
          isSelectingPoint={isSelectingMode}
          onSelectLocation={handleLocationPicked}
          tempCoords={tempCoords}
        />
      </main>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onRefreshProfile={() => user && fetchProfile(user.id)}
      />

      <AddKosModal
        isOpen={isAddKosModalOpen}
        onClose={() => {
          setIsAddKosModalOpen(false);
          setTempCoords(null);
        }}
        selectedCoords={tempCoords}
        user={user}
        onKosAdded={fetchKosListings}
      />
    </div>
  );
}