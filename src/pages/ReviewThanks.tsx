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
      <div className="w-full max-w-[560px] bg-white dark:bg-card border border-border rounded-2xl sm:rounded-[24px] shadow-sm p-6 sm:p-9 md:p-11 text-center">
        {/* Logo */}
        <NesralLogo size="sm" className="mb-6 sm:mb-8 sm:hidden" />
        <NesralLogo size="md" className="mb-6 sm:mb-9 hidden sm:inline-flex" />

        {/* Check icon */}
        <div className="relative mx-auto w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center mb-6 sm:mb-7">
          <Sparkles className="absolute -left-8 sm:-left-12 top-1 text-violet-300" size={11} strokeWidth={2} />
          <Sparkles className="absolute -left-12 sm:-left-[70px] top-6 sm:top-8 text-violet-200" size={8} strokeWidth={2} />
          <Sparkles className="absolute -left-6 sm:-left-9 top-12 sm:top-14 text-violet-300" size={10} strokeWidth={2} />
          <Sparkles className="absolute -right-8 sm:-right-12 top-1 text-violet-300" size={11} strokeWidth={2} />
          <Sparkles className="absolute -right-12 sm:-right-[70px] top-6 sm:top-8 text-violet-200" size={8} strokeWidth={2} />
          <Sparkles className="absolute -right-6 sm:-right-9 top-12 sm:top-14 text-violet-300" size={10} strokeWidth={2} />
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-green-200 bg-green-50 dark:bg-green-950/20 flex items-center justify-center">
            <CheckCircle2 className="text-green-500 w-8 h-8 sm:w-9 sm:h-9" strokeWidth={2.25} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-[26px] sm:text-[34px] md:text-[40px] font-extrabold text-foreground leading-[1.08] tracking-tight mb-4 sm:mb-5">
          Thank you for<br />your review!
        </h1>

        <p className="text-muted-foreground text-[14px] sm:text-[15px] leading-relaxed max-w-md mx-auto mb-7 sm:mb-8">
          {state.mode === 'edit'
            ? 'Your review has been updated and is pending approval. Once approved, the updated version will appear publicly on the site.'
            : 'Your review has been submitted and is pending approval. Once approved, it will appear publicly on the site.'}
        </p>

        {editUrl && (
          <div className="bg-violet-50 dark:bg-violet-950/20 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 text-left">
            <div className="flex gap-3 sm:gap-4 items-start mb-4 sm:mb-5">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center shrink-0">
                <CalendarClock className="text-violet-600 w-5 h-5" />
              </div>
              <p className="text-[13.5px] sm:text-[15px] text-foreground leading-relaxed pt-0.5">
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
              className="w-full h-11 sm:h-12 border-violet-300 dark:border-violet-800 text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:text-violet-700 font-semibold text-[14px] sm:text-[15px] rounded-xl bg-white dark:bg-transparent"
            >
              <Link to={editUrl}>
                <Pencil size={16} className="mr-2" />
                Edit my review
              </Link>
            </Button>
          </div>
        )}

        <Link to="/" className="text-violet-600 hover:text-violet-700 font-semibold text-[14px] sm:text-[15px]">
          Back to site
        </Link>

      </div>
    </div>

  );
};

export default ReviewThanks;
