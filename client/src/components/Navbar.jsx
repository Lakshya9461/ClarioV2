import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useModel } from '../context/ModelContext';
import {
  Sparkles,
  History,
  BookMarked,
  BarChart2,
  LogOut,
  User,
  Menu,
  X,
  GraduationCap,
  Shield,
  Layers,
  Terminal,
  Video,
  GitBranch,
  Cpu,
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isTeacher, isAdmin } = useAuth();
  const { modelConfig, isCustomActive, activeModelLabel, systemDefaultModel, setIsModalOpen } = useModel();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Handle escape key to close mobile menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Console', path: '/', icon: Terminal },
    { name: 'Harness', path: '/harness', icon: Cpu },
    { name: 'Shorts', path: '/shorts', icon: Video },
    { name: 'History', path: '/history', icon: History },
    { name: 'Study Lists', path: '/study-lists', icon: BookMarked },
    { name: 'Learning Map', path: '/learning-map', icon: GitBranch },
    ...(isTeacher || isAdmin
      ? [{ name: 'Analytics', path: '/analytics', icon: BarChart2 }]
      : []),
  ];

  const isNavActive = (path) =>
    location.pathname === path ||
    (path !== '/' && location.pathname.startsWith(`${path}/`)) ||
    (path === '/history' && location.pathname.startsWith('/questions/'));

  const getRoleBadge = (role) => {
    const configs = {
      teacher: { label: 'Faculty', icon: GraduationCap, cls: 'bg-amber-500/10 text-amber-300 border-amber-500/20' },
      admin:   { label: 'Admin',   icon: Shield,        cls: 'bg-rose-500/10   text-rose-300   border-rose-500/20'   },
      student: { label: 'Engineer',icon: User,          cls: 'bg-blue-500/10   text-blue-300   border-blue-500/20'   },
    };
    const cfg = configs[role] || configs.student;
    const Icon = cfg.icon;
    return (
      <span className={`inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md border font-medium ${cfg.cls}`}>
        <Icon className="w-3 h-3" />
        {cfg.label}
      </span>
    );
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#080c14]/95 backdrop-blur-md border-b border-slate-800/80 shadow-md shadow-black/40'
          : 'bg-[#080c14]/75 backdrop-blur-sm border-b border-slate-800/40'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* ── Brand Logo ── */}
          <Link to="/" className="flex items-center gap-3 group focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none rounded-lg">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-mono font-bold text-sm shadow-sm group-hover:bg-blue-500 transition-colors">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base text-white leading-none">
                  clario
                </span>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 font-medium">
                  cs-lab
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400 leading-none mt-1 hidden sm:block">
                computer science workbench
              </p>
            </div>
          </Link>

          {/* ── Desktop Nav Links ── */}
          {user && (
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-0.5 p-1 rounded-xl bg-[#0c121d]/90 border border-slate-800/90"
            >
              {navLinks.map((item) => {
                const Icon = item.icon;
                const isActive = isNavActive(item.path);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                      isActive
                        ? 'bg-[#182238] text-white shadow-sm border border-slate-700/60'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* ── Right: User Profile & Actions ── */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Model Selector / Config Trigger */}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              title={`Active Model: ${activeModelLabel}. Click to switch or configure custom LLM.`}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                isCustomActive
                  ? 'bg-blue-950/60 text-blue-300 border-blue-500/40 hover:bg-blue-900/60 hover:border-blue-500/60'
                  : 'bg-[#101726] text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Cpu className={`w-3.5 h-3.5 ${isCustomActive ? 'text-blue-400' : 'text-slate-500'}`} />
              <span className="max-w-[160px] truncate">
                {isCustomActive ? `${modelConfig.provider}: ${modelConfig.model}` : systemDefaultModel}
              </span>
              {isCustomActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-sm" />
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-800">
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-200 leading-tight">
                    {user.name}
                  </div>
                  <div className="flex justify-end mt-1">{getRoleBadge(user.role)}</div>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="p-2 text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg border border-transparent hover:border-rose-500/20 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-xs py-1.5 px-3.5"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>

          {/* ── Mobile Hamburger ── */}
          <div className="flex items-center xl:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="min-h-11 min-w-11 p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-b border-slate-800 bg-[#0b111b] px-4 pt-3 pb-5 space-y-3 animate-fade-in">
          {user && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#141d2e] border border-slate-800 mb-3">
              <div>
                <div className="text-sm font-semibold text-white">{user.name}</div>
                <div className="text-xs font-mono text-slate-400">{user.email}</div>
              </div>
              <div>{getRoleBadge(user.role)}</div>
            </div>
          )}

          <nav id="mobile-navigation" aria-label="Primary navigation" className="space-y-1">
            {user ? (
              navLinks.map((item) => {
                const Icon = item.icon;
                const isActive = isNavActive(item.path);
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                        : 'text-slate-300 hover:bg-white/[0.04]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-blue-400" />
                    <span>{item.name}</span>
                  </Link>
                );
              })
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/[0.04] rounded-lg"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm font-semibold text-blue-400 hover:bg-blue-500/10 rounded-lg"
                >
                  Create Account
                </Link>
              </>
            )}
          </nav>

          {/* Mobile Model Config Button */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsModalOpen(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono bg-[#141d2e] border border-slate-800 text-slate-300 hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none"
          >
            <span className="flex items-center gap-2">
              <Cpu className={`w-4 h-4 ${isCustomActive ? 'text-blue-400' : 'text-slate-400'}`} />
              <span>Model: {isCustomActive ? `${modelConfig.provider} (${modelConfig.model})` : `${systemDefaultModel} (Default)`}</span>
            </span>
            <span className="text-[11px] text-blue-400 font-sans">Configure</span>
          </button>

          {user && (
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/20 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
