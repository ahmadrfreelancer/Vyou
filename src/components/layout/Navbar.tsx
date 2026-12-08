import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AvatarRenderer } from '../avatar/AvatarRenderer';

export const Navbar: React.FC = () => {
  const { user, avatar, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'client'
      ? '/client/dashboard'
      : '/freelancer/dashboard';

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore Talent' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#E6E8F4]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark & wordmark */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#13112B] whitespace-nowrap shrink-0"
        >
          <span className="w-7 h-7 rounded-lg bg-[#5B4DF0] text-white inline-flex items-center justify-center text-sm font-black shadow-[0_6px_14px_-4px_rgba(91,77,240,0.55)]">
            v
          </span>
          <span>
            v<span className="text-[#5B4DF0]">You</span>
          </span>
        </Link>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#676B84]" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#13112B] ${
                isActive(link.to) ? 'text-[#13112B] font-semibold' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Auth / Dashboard Action */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#13112B] hover:bg-[#25214C] text-white text-sm font-semibold transition-all shadow-[0_8px_18px_-6px_rgba(19,17,43,0.35)] whitespace-nowrap shrink-0"
            >
              {(avatar?.avatarConfig || profile?.avatarConfig) && (
                <AvatarRenderer
                  config={avatar?.avatarConfig || profile?.avatarConfig}
                  size={22}
                  roundedClassName="rounded-md"
                  alt={user.fullName}
                />
              )}
              <span>Dashboard</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-semibold text-[#13112B] hover:text-[#5B4DF0] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-[#13112B] hover:bg-[#25214C] text-white text-sm font-semibold transition-all shadow-[0_8px_18px_-6px_rgba(19,17,43,0.3)] whitespace-nowrap shrink-0"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#13112B] hover:bg-[#F7F8FD] cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6E8F4] bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#13112B] hover:bg-[#F7F8FD]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-[#E6E8F4] flex gap-2">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#13112B] text-white text-sm font-semibold"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl border border-[#E6E8F4] text-sm font-semibold text-[#13112B]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#5B4DF0] text-white text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
