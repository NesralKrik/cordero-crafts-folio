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
    <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa] dark:bg-background p-4 md:p-10">
      <div className="w-full max-w-[720px] bg-white dark:bg-card border border-border rounded-[28px] shadow-sm p-10 md:p-16 text-center">
        {/* Logo */}
        <NesralLogo size="lg" className="mb-14" />

        {/* Check icon */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center mb-10">
          <Sparkles className="absolute -left-16 top-2 text-violet-300" size={18} strokeWidth={2} />
          <Sparkles className="absolute -left-24 top-10 text-violet-200" size={12} strokeWidth={2} />
          <Sparkles className="absolute -left-12 top-20 text-violet-300" size={14} strokeWidth={2} />
          <Sparkles className="absolute -right-16 top-2 text-violet-300" size={18} strokeWidth={2} />
          <Sparkles className="absolute -right-24 top-10 text-violet-200" size={12} strokeWidth={2} />
          <Sparkles className="absolute -right-12 top-20 text-violet-300" size={14} strokeWidth={2} />
          <div className="w-24 h-24 rounded-full border-2 border-green-200 bg-green-50 dark:bg-green-950/20 flex items-center justify-center">
            <CheckCircle2 size={52} className="text-green-500" strokeWidth={2.25} />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-[52px] md:text-[60px] font-extrabold text-foreground leading-[1.05] tracking-tight mb-8">
          Thank you for<br />your review!
        </h1>

        <p className="text-muted-foreground text-[18px] leading-relaxed max-w-lg mx-auto mb-12">
          Your review has been submitted and is pending approval. Once approved, it will appear publicly on the site.
        </p>

        {editUrl && (
          <div className="bg-violet-50 dark:bg-violet-950/20 rounded-[22px] p-7 md:p-8 mb-10 text-left">
            <div className="flex gap-5 items-start mb-6">
              <div className="w-14 h-14 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center shrink-0">
                <CalendarClock size={26} className="text-violet-600" />
              </div>
              <p className="text-[17px] text-foreground leading-relaxed pt-1">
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
              className="w-full h-14 border-violet-300 dark:border-violet-800 text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:text-violet-700 font-semibold text-[17px] rounded-2xl bg-white dark:bg-transparent"
            >
              <Link to={editUrl}>
                <Pencil size={18} className="mr-2" />
                Edit my review
              </Link>
            </Button>
          </div>
        )}

        <Link to="/" className="text-violet-600 hover:text-violet-700 font-semibold text-[17px]">
          Back to site
        </Link>
      </div>
    </div>
  );
};

export default ReviewThanks;
