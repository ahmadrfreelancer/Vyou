import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, ShieldCheck, SlidersHorizontal, Users } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { apiRequest } from '../../services/api';
import { FreelancerCard, FreelancerSummary } from '../../components/cards/FreelancerCard';
import { EmptyState, LoadingSkeleton } from '../../components/common/UI';
import { useAuth, useToast } from '../../context/AuthContext';

export const ExploreContent: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [skill, setSkill] = useState('');
  const [level, setLevel] = useState('');
  const [minRating, setMinRating] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [country, setCountry] = useState('');
  const [availability, setAvailability] = useState('');
  const [identityVerified, setIdentityVerified] = useState(false);
  const [skillVerified, setSkillVerified] = useState(false);
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiRequest<{ _id: string; name: string }[]>('/categories')).data,
  });

  const queryString = new URLSearchParams({
    search,
    category,
    skill,
    level,
    minRating,
    maxPrice,
    country,
    availability,
    identityVerified: identityVerified ? 'true' : '',
    skillVerified: skillVerified ? 'true' : '',
    sort,
    page: String(page),
    limit: '9',
  }).toString();

  const { data, isLoading } = useQuery({
    queryKey: ['explore', queryString],
    queryFn: async () =>
      (
        await apiRequest<{
          items: FreelancerSummary[];
          pagination: { total: number; page: number; totalPages: number };
        }>(`/freelancers?${queryString}`)
      ).data,
  });

  const saveMutation = useMutation({
    mutationFn: (freelancerId: string) => apiRequest(`/saved/${freelancerId}`, { method: 'POST' }),
    onSuccess: (res) => {
      toast(res.message);
      queryClient.invalidateQueries({ queryKey: ['explore'] });
      queryClient.invalidateQueries({ queryKey: ['saved'] });
    },
    onError: (err: any) => toast(err.message || 'Could not update saved state', 'error'),
  });

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setSkill('');
    setLevel('');
    setMinRating('');
    setMaxPrice('');
    setCountry('');
    setAvailability('');
    setIdentityVerified(false);
    setSkillVerified(false);
    setSort('rating');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Search & Sort Bar */}
      <div className="vyou-card-saas rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#676B84] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, username, title, skill, or category..."
              aria-label="Search freelancers"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6E8F4] bg-[#F7F8FD] focus:bg-white focus:border-[#5B4DF0] focus:outline-none text-sm"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort freelancers"
            className="px-3.5 py-2.5 rounded-xl border border-[#E6E8F4] bg-white text-sm font-medium text-[#13112B]"
          >
            <option value="rating">Highest Rated</option>
            <option value="completed">Most Completed Projects</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Lowest Starting Price</option>
          </select>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs font-medium bg-white"
          >
            <option value="">All Categories</option>
            {(categories || []).map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={skill}
            onChange={(e) => {
              setSkill(e.target.value);
              setPage(1);
            }}
            placeholder="Skill (e.g. Figma)"
            aria-label="Filter by skill"
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs"
          />

          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by minimum level"
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs font-medium bg-white"
          >
            <option value="">Any Level</option>
            <option value="1">Level 1+</option>
            <option value="2">Level 2+</option>
            <option value="3">Level 3+</option>
            <option value="4">Level 4+</option>
          </select>

          <select
            value={minRating}
            onChange={(e) => {
              setMinRating(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by minimum rating"
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs font-medium bg-white"
          >
            <option value="">Any Rating</option>
            <option value="4.0">4.0+ Stars</option>
            <option value="4.5">4.5+ Stars</option>
            <option value="4.8">4.8+ Stars</option>
          </select>

          <input
            type="number"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Max starting $"
            aria-label="Filter by max price"
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs"
          />

          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by availability"
            className="px-3 py-2 rounded-xl border border-[#E6E8F4] text-xs font-medium bg-white"
          >
            <option value="">Any Availability</option>
            <option value="Available">Available</option>
            <option value="Limited">Limited</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#13112B]">
            <input
              type="text"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setPage(1);
              }}
              placeholder="Country..."
              aria-label="Filter by country"
              className="px-3 py-1.5 rounded-lg border border-[#E6E8F4] text-xs w-36"
            />
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={identityVerified}
                onChange={(e) => {
                  setIdentityVerified(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-[#E6E8F4] text-[#5B4DF0]"
              />
              Identity Verified
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={skillVerified}
                onChange={(e) => {
                  setSkillVerified(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-[#E6E8F4] text-[#5B4DF0]"
              />
              Skill Badge Verified
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B4DF0] hover:text-[#483AD9] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" /> Reset Filters
          </button>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : !data?.items.length ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title="No matching freelancers found"
          description="Try broadening your search keywords, price ceiling, or verification filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-[#5B4DF0] text-white text-sm font-semibold cursor-pointer"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#676B84]">
            <span>
              Showing <strong className="text-[#13112B] tabular-nums">{data.items.length}</strong> of{' '}
              <strong className="text-[#13112B] tabular-nums">{data.pagination.total}</strong> admin-approved professionals
            </span>
            <span className="inline-flex items-center gap-1 text-[#159B72] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Only verified freelancers are listed publicly
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.items.map((f) => (
              <FreelancerCard
                key={f.userId}
                freelancer={f}
                showSaveButton={user?.role === 'client'}
                onToggleSave={(id) => saveMutation.mutate(id)}
              />
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3.5 py-2 rounded-xl border border-[#E6E8F4] bg-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="text-xs font-medium text-[#676B84] tabular-nums px-2">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3.5 py-2 rounded-xl border border-[#E6E8F4] bg-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const ExplorePage: React.FC<{ embeddedInClient?: boolean }> = ({ embeddedInClient = false }) => {
  if (embeddedInClient) {
    return (
      <DashboardLayout title="Explore Freelancers" subtitle="Filter identity-approved talent by avatar, badges, and level">
        <ExploreContent />
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F9FC] flex flex-col">
      <Navbar />
      <div className="vyou-aura-hero border-b border-[#E3EAF4]">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-10">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#07153B]">Explore Verified Freelancers</h1>
          <p className="text-sm text-[#5A647D] mt-1.5 max-w-2xl">
            Discover independent specialists by interactive digital identity, admin-approved CNIC verification, skill
            badges, and delivery level.
          </p>
        </div>
      </div>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        <ExploreContent />
      </main>
      <Footer />
    </div>
  );
};
