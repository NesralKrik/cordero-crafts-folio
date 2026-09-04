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
    <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa] dark:bg-background p-4 sm:p-6">
      <div className="w-full max-w-[440px] bg-white dark:bg-card border border-border rounded-2xl shadow-sm p-6 sm:p-8 text-center">
        {/* Logo */}
        <NesralLogo size="sm" className="mb-5 sm:mb-6 sm:hidden" />
        <NesralLogo size="md" className="mb-6 hidden sm:inline-flex" />

        {/* Check icon */}
        <div className="relative mx-auto w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center mb-5">
          <Sparkles className="absolute -left-8 sm:-left-12 top-1 text-violet-300" size={11} strokeWidth={2} />
          <Sparkles className="absolute -left-12 sm:-left-[70px] top-6 sm:top-8 text-violet-200" size={8} strokeWidth={2} />
          <Sparkles className="absolute -left-6 sm:-left-9 top-12 sm:top-14 text-violet-300" size={10} strokeWidth={2} />
          <Sparkles className="absolute -right-8 sm:-right-12 top-1 text-violet-300" size={11} strokeWidth={2} />
          <Sparkles className="absolute -right-12 sm:-right-[70px] top-6 sm:top-8 text-violet-200" size={8} strokeWidth={2} />
          <Sparkles className="absolute -right-6 sm:-right-9 top-12 sm:top-14 text-violet-300" size={10} strokeWidth={2} />
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-green-200 bg-green-50 dark:bg-green-950/20 flex items-center justify-center">
            <CheckCircle2 className="text-green-500 w-7 h-7 sm:w-8 sm:h-8" strokeWidth={2.25} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-[22px] sm:text-[26px] font-extrabold text-foreground leading-[1.08] tracking-tight mb-3 sm:mb-4">
          Thank you for<br />your review!
        </h1>

        <p className="text-muted-foreground text-[13px] sm:text-[14px] leading-relaxed max-w-sm mx-auto mb-6">
          {state.mode === 'edit'
            ? 'Your review has been updated and is pending approval. Once approved, the updated version will appear publicly on the site.'
            : 'Your review has been submitted and is pending approval. Once approved, it will appear publicly on the site.'}
        </p>

        {editUrl && (
          <div className="bg-violet-50 dark:bg-violet-950/20 rounded-2xl p-4 sm:p-5 mb-5 sm:mb-6 text-left">
            <div className="flex gap-3 sm:gap-4 items-start mb-3 sm:mb-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center shrink-0">
                <CalendarClock className="text-violet-600 w-5 h-5" />
              </div>
              <p className="text-[12.5px] sm:text-[13.5px] text-foreground leading-relaxed pt-0.5">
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
              className="w-full h-10 sm:h-11 border-violet-300 dark:border-violet-800 text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:text-violet-700 font-semibold text-[13.5px] rounded-xl bg-white dark:bg-transparent"
            >
              <Link to={editUrl}>
                <Pencil size={16} className="mr-2" />
                Edit my review
              </Link>
            </Button>
          </div>
        )}

        <Link to="/" className="text-violet-600 hover:text-violet-700 font-semibold text-[13.5px]">
          Back to site
        </Link>

      </div>
    </div>

  );
};

export default ReviewThanks;
