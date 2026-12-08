import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AvatarRenderer } from '../avatar/AvatarRenderer';
import { BrandLogo } from '../common/BrandLogo';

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
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-[#E3EAF4]/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Uploaded Brand Logo */}
        <BrandLogo to="/" size="md" />

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A647D]" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#07153B] ${
                isActive(link.to) ? 'text-[#07153B] font-semibold' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Animated Auth / Dashboard Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <Link
              to={dashboardPath}
              className="vyou-btn-motion vyou-btn-sheen inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#07153B] hover:bg-[#0E235C] text-white text-sm font-semibold shadow-[0_8px_18px_-6px_rgba(7,21,59,0.38)] whitespace-nowrap shrink-0"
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
                className="vyou-btn-motion px-3.5 py-2 rounded-xl text-sm font-semibold text-[#07153B] hover:text-[#5E43F3] hover:bg-[#F6F9FC] whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="vyou-btn-motion vyou-btn-sheen px-4 py-2 rounded-xl bg-gradient-to-r from-[#5E43F3] to-[#4A5EF4] hover:from-[#4C32DB] hover:to-[#3A4CE2] text-white text-sm font-semibold shadow-[0_10px_22px_-8px_rgba(94,67,243,0.48)] whitespace-nowrap shrink-0"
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
          className="md:hidden p-2 rounded-lg text-[#07153B] hover:bg-[#F6F9FC] cursor-pointer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E3EAF4] bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#07153B] hover:bg-[#F6F9FC]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-[#E3EAF4] flex gap-2">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#07153B] text-white text-sm font-semibold"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl border border-[#E3EAF4] text-sm font-semibold text-[#07153B]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-4 py-2.5 rounded-xl bg-[#5E43F3] text-white text-sm font-semibold"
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
