import { Code2, LayoutDashboard, MessageSquare, PhoneIncoming, Users } from 'lucide-react';
import { AppTab } from '../types/assistant';

interface TopNavBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onTriggerDemoCall: () => void;
  isRingingOrActive: boolean;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'dashboard', label: 'Boshqaruv' },
  { id: 'contacts', label: 'Kontaktlar' },
  { id: 'sms', label: 'SMS xabarlar' },
  { id: 'code', label: 'Android kod' },
];

export function TopNavBar({
  activeTab,
  onSelectTab,
  onTriggerDemoCall,
  isRingingOrActive,
}: TopNavBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-md"
          >
            Ovozli Yordamchi
          </button>

          <nav
            aria-label="Asosiy menyu"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`min-h-[44px] px-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    isActive
                      ? 'border-teal-600 text-slate-900'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onTriggerDemoCall}
              disabled={isRingingOrActive}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <PhoneIncoming className="w-4 h-4 shrink-0" />
              <span>Sinov qo'ng'irog'i</span>
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobil menyu"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      >
        <div className="grid grid-cols-4 h-16">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className={`flex flex-col items-center justify-center min-h-[44px] whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'dashboard' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[11px] font-medium mt-1">Boshqaruv</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('contacts')}
            className={`flex flex-col items-center justify-center min-h-[44px] whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'contacts' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[11px] font-medium mt-1">Kontaktlar</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('sms')}
            className={`flex flex-col items-center justify-center min-h-[44px] whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'sms' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[11px] font-medium mt-1">SMS</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('code')}
            className={`flex flex-col items-center justify-center min-h-[44px] whitespace-nowrap shrink-0 transition-colors ${
              activeTab === 'code' ? 'text-teal-700' : 'text-slate-500'
            }`}
          >
            <Code2 className="w-5 h-5" />
            <span className="text-[11px] font-medium mt-1">Kod</span>
          </button>
        </div>
      </nav>
    </>
  );
}
