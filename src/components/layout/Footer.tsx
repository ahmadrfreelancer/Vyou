import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F6F9FC] border-t border-[#E3EAF4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3.5">
            <BrandLogo to="/" size="lg" />
            <p className="text-sm text-[#5A647D] max-w-md leading-relaxed">
              An identity-verified freelance marketplace uniting interactive digital avatars, admin-approved CNIC +
              selfie screening, server-graded skill assessments, and direct client workspaces.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#07153B] mb-3">Marketplace</h4>
            <ul className="space-y-2.5 text-sm text-[#5A647D]">
              <li>
                <Link to="/explore" className="hover:text-[#07153B] transition-colors">
                  Explore Freelancers
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-[#07153B] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/avatar-gallery" className="hover:text-[#07153B] transition-colors">
                  Avatar Library Showcase
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#07153B] transition-colors">
                  About vYou
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-[#07153B] mb-3">Account</h4>
            <ul className="space-y-2.5 text-sm text-[#5A647D]">
              <li>
                <Link to="/register" className="hover:text-[#07153B] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#07153B] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[#07153B] transition-colors">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E3EAF4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5A647D]">
          <p>© {new Date().getFullYear()} vYou Marketplace. All rights reserved.</p>
          <p>Admin-verified CNIC + selfie onboarding · Platform-issued skill badges · Private identity storage.</p>
        </div>
      </div>
    </footer>
  );
};
