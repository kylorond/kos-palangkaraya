import React from 'react';

export default function Navbar({ user, profile, onOpenAuth, onOpenAddKos, onLogout }) {
  return (
    <nav className="h-16 bg-white/90 backdrop-blur-md px-6 flex justify-between items-center border-b border-slate-200/80 shadow-xs relative z-20">
      {/* Brand Identity */}
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            KOS
            <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider uppercase">
              Palangkaraya
            </span>
          </h1>
        </div>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <div className="hidden sm:flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 pl-2 pr-3.5 py-1.5 rounded-xl">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs uppercase shadow-xs">
                {profile?.full_name ? profile.full_name[0] : 'U'}
              </div>
              <div className="flex flex-col text-left">
                <span className="font-semibold text-xs text-slate-800 leading-tight">
                  {profile?.full_name || 'Pengguna'}
                </span>
                <span className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wider">
                  {profile?.role === 'pemasar' ? 'Pemasar Kos' : 'Pencari Kos'}
                </span>
              </div>
            </div>

            {profile?.role === 'pemasar' && (
              <button
                onClick={onOpenAddKos}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl text-xs transition-all shadow-md shadow-indigo-600/20 active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <span>+ Pasang Iklan</span>
              </button>
            )}

            <button
              onClick={onLogout}
              className="text-slate-500 hover:text-red-600 hover:bg-red-50 p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
              title="Keluar"
            >
              Keluar
            </button>
          </>
        ) : (
          <button
            onClick={onOpenAuth}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            Masuk / Daftar
          </button>
        )}
      </div>
    </nav>
  );
}