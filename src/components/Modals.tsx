import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  HeartPulse,
  Newspaper,
  PhoneCall,
  Pin,
  Search,
  ShieldAlert,
  TrainFront,
  Trees,
  X,
} from 'lucide-react';
import {
  ALL_PROVIDERS,
  HELPLINE_CONTACTS,
  NavGroupId,
  QuickFilterId,
} from '../data/perthGuideData';
import { RightUtilitySidebar } from './RightUtilitySidebar';

interface HelplinesModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelplinesModal: React.FC<HelplinesModalProps> = ({ open, onClose }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const copyText = (id: string, value: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Emergency and WA Helplines"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2029]/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl thin-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F0F1F7]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[18px] font-bold text-[#1E2029]">
                Emergency &amp; WA Helplines
              </h2>
              <p className="text-[12px] text-[#8A8E9E]">
                Urgent Australian contacts, 24h health advice, tenancy and pet support
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency modal"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F7FB] text-[#5C6073] hover:bg-[#ECEEF6] hover:text-[#1E2029] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {HELPLINE_CONTACTS.map((contact) => {
            const isCopied = copiedId === contact.id;
            return (
              <div
                key={contact.id}
                className={`rounded-2xl p-4 border ${
                  contact.urgent
                    ? 'bg-[#FFF7F7] border-red-100'
                    : 'bg-[#F8F9FD] border-[#ECEEF6]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-[#8A8E9E]">
                      {contact.category}
                    </div>
                    <h3 className="text-[14.5px] font-bold text-[#1E2029]">
                      {contact.name}
                    </h3>
                  </div>

                  {contact.number && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => copyText(contact.id, contact.number!)}
                        className="inline-flex items-center gap-1 rounded-xl bg-white border border-[#E6E8F2] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#5C6073] hover:text-[#1E2029]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <a
                        href={`tel:${contact.number.replace(/\s+/g, '')}`}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-bold text-white tabular-nums transition-colors ${
                          contact.number === '000'
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-[#5B5CE6] hover:bg-[#4A4BD4]'
                        }`}
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        <span>{contact.number}</span>
                      </a>
                    </div>
                  )}
                </div>

                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#575B6E]">
                  {contact.description}
                </p>

                {contact.url && (
                  <a
                    href={contact.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#5B5CE6] hover:text-[#4A4BD4]"
                  >
                    <span>Visit official website</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface PinShortcutsModalProps {
  open: boolean;
  onClose: () => void;
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
}

export const PinShortcutsModal: React.FC<PinShortcutsModalProps> = ({
  open,
  onClose,
  pinnedIds,
  onTogglePin,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = ALL_PROVIDERS.filter((p) => {
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sectionTitle.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Manage Pinned Shortcuts"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2029]/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-lg max-h-[85vh] flex-col rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#F0F1F7]">
          <div>
            <h2 className="text-[18px] font-bold text-[#1E2029]">
              Customize Pinned Shortcuts
            </h2>
            <p className="text-[12px] text-[#8A8E9E] mt-0.5">
              Pin your daily Perth apps for 1-tap launch ({pinnedIds.length} pinned)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pin manager"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F7FB] text-[#5C6073] hover:bg-[#ECEEF6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8E9E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Coles, Transperth, Synergy, HotDoc..."
            className="w-full rounded-2xl bg-[#F6F7FB] pl-10 pr-4 py-2.5 text-[13px] text-[#1E2029] placeholder:text-[#8A8E9E] focus:outline-none focus:ring-2 focus:ring-[#5B5CE6]"
          />
        </div>

        <div className="mt-3 flex-1 overflow-y-auto space-y-1.5 pr-1 thin-scrollbar">
          {filtered.map((p) => {
            const pinned = pinnedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onTogglePin(p.id)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                  pinned
                    ? 'bg-[#EEF0FF] border border-[#D4D7FA]'
                    : 'bg-[#F9FAFD] border border-transparent hover:bg-[#F3F4FA]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: p.accentColor }}
                  >
                    {p.shortCode}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-bold text-[#1E2029]">
                      {p.name}
                    </div>
                    <div className="truncate text-[11.5px] text-[#8A8E9E]">
                      {p.sectionTitle}
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-[11.5px] font-semibold ${
                    pinned
                      ? 'bg-[#5B5CE6] text-white'
                      : 'bg-white text-[#5C6073] border border-[#E6E8F2]'
                  }`}
                >
                  <Pin className="h-3 w-3" />
                  <span>{pinned ? 'Pinned' : 'Pin'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface MobileMoreDrawerProps {
  open: boolean;
  onClose: () => void;
  activeNav: NavGroupId;
  activeSectionNumber: string | null;
  quickFilter: QuickFilterId;
  onSelectNav: (nav: NavGroupId) => void;
  onToggleLocalFocus: () => void;
  savedCount: number;
  pinnedIds: string[];
  onOpenPinModal: () => void;
  onOpenHelplines: () => void;
  onJumpToSection: (group: NavGroupId, sectionNumber?: string) => void;
}

export const MobileMoreDrawer: React.FC<MobileMoreDrawerProps> = ({
  open,
  onClose,
  activeNav,
  activeSectionNumber,
  quickFilter,
  onSelectNav,
  onToggleLocalFocus,
  savedCount,
  pinnedIds,
  onOpenPinModal,
  onOpenHelplines,
  onJumpToSection,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="More Perth categories and quick tools"
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2029]/45 backdrop-blur-xs lg:hidden"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[340px] flex-col overflow-y-auto bg-white p-5 shadow-2xl thin-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#F0F1F7]">
          <h2 className="text-[16px] font-bold text-[#1E2029]">
            More Categories &amp; Tools
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu drawer"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6F7FB] text-[#5C6073]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Extra nav categories not on the 4-tab bottom bar */}
        <div className="mt-4 space-y-1.5 pb-5 border-b border-[#F0F1F7]">
          <button
            type="button"
            onClick={() => {
              onSelectNav('parks-recs');
              onClose();
            }}
            className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-semibold ${
              activeNav === 'parks-recs'
                ? 'bg-[#5B5CE6] text-white'
                : 'bg-[#F8F9FD] text-[#1E2029]'
            }`}
          >
            <Trees className="h-4 w-4" />
            <span>Parks &amp; Recs</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectNav('perth-news');
              onClose();
            }}
            className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-semibold ${
              activeNav === 'perth-news'
                ? 'bg-[#5B5CE6] text-white'
                : 'bg-[#F8F9FD] text-[#1E2029]'
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>Perth News</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectNav('transport-auto');
              onClose();
            }}
            className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-semibold ${
              activeNav === 'transport-auto'
                ? 'bg-[#5B5CE6] text-white'
                : 'bg-[#F8F9FD] text-[#1E2029]'
            }`}
          >
            <TrainFront className="h-4 w-4" />
            <span>Transport &amp; Auto</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectNav('health-pets-gov');
              onClose();
            }}
            className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-semibold ${
              activeNav === 'health-pets-gov'
                ? 'bg-[#5B5CE6] text-white'
                : 'bg-[#F8F9FD] text-[#1E2029]'
            }`}
          >
            <HeartPulse className="h-4 w-4" />
            <span>Health, Pets &amp; Gov</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectNav('saved');
              onClose();
            }}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-[13.5px] font-semibold ${
              activeNav === 'saved'
                ? 'bg-[#5B5CE6] text-white'
                : 'bg-[#F8F9FD] text-[#1E2029]'
            }`}
          >
            <span className="flex items-center gap-3">
              <Bookmark className="h-4 w-4" />
              <span>Saved Places</span>
            </span>
            <span className="text-[12px] font-bold tabular-nums">{savedCount}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenHelplines();
            }}
            className="flex w-full items-center gap-3 rounded-2xl bg-red-50 px-3.5 py-2.5 text-[13.5px] font-bold text-red-700"
          >
            <PhoneCall className="h-4 w-4" />
            <span>Emergency &amp; Helplines (000)</span>
          </button>
        </div>

        {/* Full right-hand utility sidebar inside the mobile drawer */}
        <div className="mt-5">
          <RightUtilitySidebar
            activeNav={activeNav}
            activeSectionNumber={activeSectionNumber}
            quickFilter={quickFilter}
            onToggleLocalFocus={onToggleLocalFocus}
            pinnedIds={pinnedIds}
            onOpenPinModal={() => {
              onClose();
              onOpenPinModal();
            }}
            onJumpToSection={(group, sec) => {
              onJumpToSection(group, sec);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
