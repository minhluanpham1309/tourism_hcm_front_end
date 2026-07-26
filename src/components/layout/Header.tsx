'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, FileStack, Menu, Search, ShieldCheck, X } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Tra cứu & Gợi ý', icon: Search },
  { href: '/reports', label: 'Đồng bộ báo cáo', icon: FileStack },
  { href: '/admin', label: 'Quản trị', icon: ShieldCheck },
];

export const Header: React.FC<{ title?: string }> = ({ title = 'Du lịch TP. Hồ Chí Minh' }) => {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className="glass sticky top-0 z-50 border-b border-slate-200/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Thuong hieu */}
          <Link href="/" className="group flex min-w-0 items-center gap-3">
            <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-[var(--shadow-brand)] transition-transform group-hover:scale-105">
              <Compass className="h-5 w-5 text-white" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-bold leading-tight tracking-tight text-slate-900">
                {title}
              </span>
              <span className="hidden text-xs leading-tight text-slate-500 sm:block">
                Tra cứu địa giới hành chính &amp; gợi ý điểm đến
              </span>
            </span>
          </Link>

          {/* Dieu huong — desktop */}
          <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white/70 p-1 md:flex">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  isActive(href)
                    ? 'bg-primary-600 text-white shadow-[var(--shadow-brand)]'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Dieu huong — mobile */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <nav className="animate-fade-in flex flex-col gap-1 border-t border-slate-200/70 py-3 md:hidden">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={isActive(href) ? 'page' : undefined}
                className={`inline-flex items-center gap-3 rounded-xl px-4 py-3 text-[0.95rem] font-semibold ${
                  isActive(href) ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
};
