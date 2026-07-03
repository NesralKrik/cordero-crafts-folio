import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Pencil, CalendarClock } from 'lucide-react';

const ReviewThanks: React.FC = () => {
  const loc = useLocation();
  const state = (loc.state ?? {}) as { editToken?: string; expiresAt?: string; mode?: 'create' | 'edit' };
  const editUrl = state.editToken ? `/review/edit/${state.editToken}` : null;
  const expiresAt = state.expiresAt ? new Date(state.expiresAt) : null;
  const expiresFormatted = expiresAt
    ? expiresAt.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })
    : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f6fa] dark:bg-background p-4">
      <div className="w-full max-w-xl bg-white dark:bg-card border border-border rounded-2xl shadow-sm p-8 md:p-12 text-center">
        {/* Logo */}
        <div className="inline-flex items-center gap-2 mb-10">
          <div className="w-9 h-9 bg-violet-600 rounded-lg flex items-center justify-center text-white font-extrabold text-xl">N</div>
          <span className="text-2xl font-extrabold tracking-[0.15em] text-foreground">NESRAL</span>
        </div>

        {/* Check icon */}
        <div className="mx-auto w-20 h-20 rounded-full border-2 border-green-200 bg-green-50 dark:bg-green-950/20 flex items-center justify-center mb-8">
          <CheckCircle2 size={40} className="text-green-500" strokeWidth={2.5} />
        </div>

        {/* Heading */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-6">
          Thank you for<br />your review!
        </h1>

        <p className="text-muted-foreground text-base leading-relaxed max-w-md mx-auto mb-10">
          Your review has been submitted and is pending approval. Once approved, it will appear publicly on the site.
        </p>

        {editUrl && (
          <div className="bg-violet-50 dark:bg-violet-950/20 rounded-2xl p-6 mb-8 text-left">
            <div className="flex gap-4 items-start mb-5">
              <div className="w-12 h-12 rounded-full bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center shrink-0">
                <CalendarClock size={22} className="text-violet-600" />
              </div>
              <p className="text-sm text-foreground leading-relaxed">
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
              className="w-full h-12 border-violet-300 dark:border-violet-800 text-violet-600 hover:bg-violet-100 dark:hover:bg-violet-950/40 hover:text-violet-700 font-semibold rounded-xl bg-white dark:bg-transparent"
            >
              <Link to={editUrl}>
                <Pencil size={16} className="mr-2" />
                Edit my review
              </Link>
            </Button>
          </div>
        )}

        <Link to="/" className="text-violet-600 hover:text-violet-700 font-semibold text-base">
          Back to site
        </Link>
      </div>
    </div>
  );
};

export default ReviewThanks;
