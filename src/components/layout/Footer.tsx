import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F8F9FC] border-t border-[#E7E9F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="font-display text-xl font-extrabold tracking-tight text-[#17152F]">
              v<span className="text-[#5146E5]">You</span>
            </Link>
            <p className="text-sm text-[#73778A] max-w-md leading-relaxed">
              Your Skills. Your Identity. Your Digital Presence. An independent freelance marketplace centered around
              custom digital avatars, verified skill assessments, and transparent project collaboration.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#17152F] mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-[#73778A]">
              <li>
                <Link to="/explore" className="hover:text-[#17152F] transition-colors">
                  Explore Freelancers
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#17152F] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/avatar-gallery" className="hover:text-[#17152F] transition-colors">
                  Avatar Library Showcase
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#17152F] transition-colors">
                  About vYou
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#17152F] mb-3">Account</h4>
            <ul className="space-y-2 text-sm text-[#73778A]">
              <li>
                <Link to="/register" className="hover:text-[#17152F] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#17152F] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[#17152F] transition-colors">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E7E9F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#73778A]">
          <p>© {new Date().getFullYear()} vYou Marketplace. Independent MVP platform.</p>
          <p>Assessments and badges are platform-issued credentials; project escrow is not automated in MVP.</p>
        </div>
      </div>
    </footer>
  );
};
