import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Pencil } from 'lucide-react';

const ReviewThanks: React.FC = () => {
  const loc = useLocation();
  const state = (loc.state ?? {}) as { editToken?: string; expiresAt?: string; mode?: 'create' | 'edit' };
  const editUrl = state.editToken ? `/review/edit/${state.editToken}` : null;
  const expiresAt = state.expiresAt ? new Date(state.expiresAt) : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="glass-card p-8 rounded-xl max-w-md text-center">
        <CheckCircle2 size={56} className="mx-auto text-green-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Thank you for your review!</h1>
        <p className="text-muted-foreground mb-6">
          Your review has been submitted and is pending approval. Once approved, it will appear publicly on the site.
        </p>
        {editUrl && (
          <div className="bg-muted/50 rounded-lg p-4 mb-4 text-left">
            <p className="text-sm mb-3">
              Need to make changes? You can edit your review within the next 48 hours
              {expiresAt && <> (until <strong>{expiresAt.toLocaleString()}</strong>)</>}.
            </p>
            <Button asChild className="w-full" variant="secondary">
              <Link to={editUrl}><Pencil size={14} className="mr-2" />Edit my review</Link>
            </Button>
          </div>
        )}
        <Link to="/" className="text-accent hover:underline text-sm">Back to site</Link>
      </div>
    </div>
  );
};

export default ReviewThanks;
