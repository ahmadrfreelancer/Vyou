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
    { to: '/explore', label: 'Explore Freelancers' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E7E9F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <Link
          to="/"
          className="font-display text-xl font-extrabold tracking-tight text-[#17152F] whitespace-nowrap shrink-0"
        >
          v<span className="text-[#5146E5]">You</span>
        </Link>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#73778A]" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#17152F] ${
                isActive(link.to) ? 'text-[#17152F] font-semibold' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Auth / Dashboard Action */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {(avatar?.avatarConfig || profile?.avatarConfig) && (
                <AvatarRenderer
                  config={avatar?.avatarConfig || profile?.avatarConfig}
                  size={24}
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
                className="px-3.5 py-2 text-sm font-semibold text-[#17152F] hover:text-[#5146E5] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-[#5146E5] hover:bg-[#4035C9] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#17152F] hover:bg-[#F8F9FC] cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E7E9F0] bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#17152F] hover:bg-[#F8F9FC]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-[#E7E9F0] flex gap-2">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#5146E5] text-white text-sm font-semibold"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl border border-[#E7E9F0] text-sm font-semibold text-[#17152F]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#5146E5] text-white text-sm font-semibold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
