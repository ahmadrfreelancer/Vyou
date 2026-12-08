import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F7F8FD] border-t border-[#E6E8F4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#13112B]">
              <span className="w-7 h-7 rounded-lg bg-[#5B4DF0] text-white inline-flex items-center justify-center text-sm font-black">
                v
              </span>
              <span>
                v<span className="text-[#5B4DF0]">You</span>
              </span>
            </Link>
            <p className="text-sm text-[#676B84] max-w-md leading-relaxed">
              Your Skills. Your Identity. Your Digital Presence. An identity-verified freelance marketplace centered
              around custom digital avatars, skill assessments, and direct project collaboration.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#13112B] mb-3">Marketplace</h4>
            <ul className="space-y-2.5 text-sm text-[#676B84]">
              <li>
                <Link to="/explore" className="hover:text-[#13112B] transition-colors">
                  Explore Freelancers
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#13112B] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/avatar-gallery" className="hover:text-[#13112B] transition-colors">
                  Avatar Library Showcase
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#13112B] transition-colors">
                  About vYou
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#13112B] mb-3">Account</h4>
            <ul className="space-y-2.5 text-sm text-[#676B84]">
              <li>
                <Link to="/register" className="hover:text-[#13112B] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#13112B] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[#13112B] transition-colors">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E6E8F4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#676B84]">
          <p>© {new Date().getFullYear()} vYou Marketplace. Independent SaaS platform.</p>
          <p>Admin-verified CNIC + selfie onboarding · Platform-issued skill badges · Encrypted private storage.</p>
        </div>
      </div>
    </footer>
  );
};
