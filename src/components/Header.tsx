import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button, Drawer } from './avara';

interface HeaderProps {
  activeTeamId: string | null;
  onNavigateHome: (hash?: string) => void;
  onOpenTeam: (teamId: string) => void;
  onOpenRegister: () => void;
}

const SECTION_LINKS = [
  { hash: '#tournaments', label: 'Tournaments' },
  { hash: '#matches', label: 'Matches' },
  { hash: '#rankings', label: 'Rankings' },
  { hash: '#lft', label: 'Find Squad' },
];

export function Header({
  activeTeamId,
  onNavigateHome,
  onOpenTeam,
  onOpenRegister,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionClick = (hash: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(hash);
  };

  const handleTeamsClick = () => {
    setMobileMenuOpen(false);
    onOpenTeam('BAD-66373');
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#0E0F12]/95 backdrop-blur-sm border-b border-[#262A34]">
        <div className="max-w-[1360px] mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-6 lg:gap-8">
          {/* Zone 1: Single-element clean display wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#F5F6F8] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            HEAD TO <span className="text-[#FF5500]">GLORY</span>
          </a>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A7B5]"
          >
            {SECTION_LINKS.map((link) => (
              <a
                key={link.hash}
                href={`/${link.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionClick(link.hash);
                }}
                className="py-1 border-b-2 border-transparent hover:border-[#FF5500] hover:text-[#F5F6F8] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/team/BAD-66373"
              onClick={(e) => {
                e.preventDefault();
                handleTeamsClick();
              }}
              aria-current={activeTeamId ? 'page' : undefined}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTeamId
                  ? 'border-[#FF5500] text-[#F5F6F8]'
                  : 'border-transparent hover:border-[#FF5500] hover:text-[#F5F6F8]'
              }`}
            >
              Team Profile
            </a>
          </nav>

          {/* Zone 3: Single primary action (Avara UI Button) + mobile drawer trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button
              variant="shine"
              size="md"
              onClick={onOpenRegister}
              className="px-3 sm:px-4 h-9 sm:h-10 text-xs sm:text-sm"
            >
              Register Squad
            </Button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-[#262A34] text-[#F5F6F8] hover:bg-[#1C1F26] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Avara UI Drawer for mobile navigation */}
      <Drawer
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        title="Head to Glory"
      >
        <div className="flex flex-col justify-between h-full gap-6">
          <nav aria-label="Mobile navigation" className="space-y-1">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.hash}
                href={`/${link.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionClick(link.hash);
                }}
                className="block px-3 py-3 text-base font-medium text-[#F5F6F8] hover:bg-[#1C1F26] rounded-sm transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/team/BAD-66373"
              onClick={(e) => {
                e.preventDefault();
                handleTeamsClick();
              }}
              className="block px-3 py-3 text-base font-medium text-[#FF5500] hover:bg-[#1C1F26] rounded-sm transition-colors"
            >
              Team Profile (BAD-66373)
            </a>
          </nav>

          <div className="pt-4 border-t border-[#262A34]">
            <Button
              variant="primary"
              fullWidth
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRegister();
              }}
            >
              Register Squad
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  );
}
