import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Pencil, CalendarClock, Sparkles } from 'lucide-react';
import NesralLogo from '@/components/shared/NesralLogo';

const ReviewThanks: React.FC = () => {
  const loc = useLocation();
  const state = (loc.state ?? {}) as { editToken?: string; expiresAt?: string; mode?: 'create' | 'edit' };
  const editUrl = state.editToken ? `/review/edit/${state.editToken}` : null;
  const expiresAt = state.expiresAt ? new Date(state.expiresAt) : null;
  const expiresFormatted = expiresAt
    ? expiresAt.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })
    : null;

  React.useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    root.classList.remove('dark');
    return () => { if (hadDark) root.classList.add('dark'); };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa] dark:bg-background p-3 sm:p-6 md:p-10">
      <div className="w-full max-w-[720px] bg-white dark:bg-card border border-border rounded-2xl sm:rounded-[28px] shadow-sm p-6 sm:p-10 md:p-16 text-center">
        {/* Logo */}
        <NesralLogo size="md" className="mb-8 sm:mb-12 md:mb-14 sm:hidden" />
        <NesralLogo size="lg" className="mb-8 sm:mb-12 md:mb-14 hidden sm:inline-flex" />

        {/* Check icon */}
        <div className="relative mx-auto w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center mb-8 sm:mb-10">
          <Sparkles className="absolute -left-10 sm:-left-16 top-1 sm:top-2 text-violet-300" size={14} strokeWidth={2} />
          <Sparkles className="absolute -left-16 sm:-left-24 top-8 sm:top-10 text-violet-200" size={10} strokeWidth={2} />
          <Sparkles className="absolute -left-8 sm:-left-12 top-16 sm:top-20 text-violet-300" size={12} strokeWidth={2} />
          <Sparkles className="absolute -right-10 sm:-right-16 top-1 sm:top-2 text-violet-300" size={14} strokeWidth={2} />
          <Sparkles className="absolute -right-16 sm:-right-24 top-8 sm:top-10 text-violet-200" size={10} strokeWidth={2} />
          <Sparkles className="absolute -right-8 sm:-right-12 top-16 sm:top-20 text-violet-300" size={12} strokeWidth={2} />
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-green-200 bg-green-50 dark:bg-green-950/20 flex items-center justify-center">
            <CheckCircle2 className="text-green-500 w-11 h-11 sm:w-[52px] sm:h-[52px]" strokeWidth={2.25} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-[34px] sm:text-[46px] md:text-[60px] font-extrabold text-foreground leading-[1.05] tracking-tight mb-6 sm:mb-8">
          Thank you for<br />your review!
        </h1>

        <p className="text-muted-foreground text-[15px] sm:text-[17px] md:text-[18px] leading-relaxed max-w-lg mx-auto mb-8 sm:mb-12 px-2">
          {state.mode === 'edit'
            ? 'Your review has been updated and is pending approval. Once approved, the updated version will appear publicly on the site.'
            : 'Your review has been submitted and is pending approval. Once approved, it will appear publicly on the site.'}
        </p>

        {editUrl && (
          <div className="bg-violet-50 dark:bg-violet-950/20 rounded-2xl sm:rounded-[22px] p-5 sm:p-7 md:p-8 mb-8 sm:mb-10 text-left">
            <div className="flex gap-4 sm:gap-5 items-start mb-5 sm:mb-6">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center shrink-0">
                <CalendarClock className="text-violet-600 w-6 h-6 sm:w-[26px] sm:h-[26px]" />
              </div>
              <p className="text-[14px] sm:text-[16px] md:text-[17px] text-foreground leading-relaxed pt-0.5 sm:pt-1">
                Need to make changes? You can edit your review within the next 48 hours
                {expiresFormatted && (
                  <>
                    {' '}(until <span className="text-violet-600 font-semibold">{expiresFormatted}</span>)
                  </>
                )}.
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              className="w-full h-12 sm:h-14 border-violet-300 dark:border-violet-800 text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:text-violet-700 font-semibold text-[15px] sm:text-[17px] rounded-xl sm:rounded-2xl bg-white dark:bg-transparent"
            >
              <Link to={editUrl}>
                <Pencil size={18} className="mr-2" />
                Edit my review
              </Link>
            </Button>
          </div>
        )}

        <Link to="/" className="text-violet-600 hover:text-violet-700 font-semibold text-[15px] sm:text-[17px]">
          Back to site
        </Link>
      </div>
    </div>

  );
};

export default ReviewThanks;
