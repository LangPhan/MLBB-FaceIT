import { Plus } from 'lucide-react';
import { Button } from './avara';

interface OrganizerFooterProps {
  onOpenCreateTournament: () => void;
  onNavigateHome: (hash?: string) => void;
  onOpenTeam: (teamId: string) => void;
}

export function OrganizerFooter({
  onOpenCreateTournament,
  onNavigateHome,
  onOpenTeam,
}: OrganizerFooterProps) {
  return (
    <>
      {/* Organizer Callout Band */}
      <section
        id="organize"
        className="scroll-mt-16 py-14 lg:py-16 border-b border-[#262A34] bg-[#15171C]"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#FF5500] mb-2">
                Community &amp; Org Bracket Tools
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold text-[#F5F6F8] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Host your own verified MLBB tournament in minutes
              </h2>
              <p className="text-sm sm:text-base text-[#A1A7B5] mt-2 leading-relaxed">
                Configure 5v5 draft cups or 1v1 solo ladders, automate team check-ins, publish
                shareable brackets, and track verified payouts directly on headtoglory.com.
              </p>
            </div>

            <div className="shrink-0">
              <Button variant="shine" size="lg" onClick={onOpenCreateTournament}>
                <Plus className="w-4 h-4" />
                <span>Create Tournament</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#0E0F12] py-10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-[#262A34]">
            <div>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome();
                }}
                className="font-display text-xl font-extrabold tracking-tight text-[#F5F6F8]"
              >
                HEAD TO <span className="text-[#FF5500]">GLORY</span>
              </a>
              <p className="text-xs text-[#6E7585] mt-1">
                Independent Mobile Legends: Bang Bang tournament platform · headtoglory.com
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#A1A7B5]"
            >
              <a
                href="/#tournaments"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('#tournaments');
                }}
                className="hover:text-[#F5F6F8] transition-colors"
              >
                Tournaments
              </a>
              <a
                href="/#matches"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('#matches');
                }}
                className="hover:text-[#F5F6F8] transition-colors"
              >
                Match Center
              </a>
              <a
                href="/#rankings"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('#rankings');
                }}
                className="hover:text-[#F5F6F8] transition-colors"
              >
                Rankings
              </a>
              <a
                href="/team/BAD-66373"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenTeam('BAD-66373');
                }}
                className="hover:text-[#F5F6F8] transition-colors"
              >
                Team BAD-66373
              </a>
              <a
                href="/#organize"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateHome('#organize');
                }}
                className="hover:text-[#F5F6F8] transition-colors"
              >
                Organize
              </a>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#6E7585]">
            <p>© 2026 Head to Glory Esports. All rights reserved.</p>
            <p>
              Not affiliated with or endorsed by Moonton. Mobile Legends: Bang Bang is a registered
              trademark of Shanghai Moonton Technology Co., Ltd.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
