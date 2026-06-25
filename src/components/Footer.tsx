
import React from 'react';
import { ArrowUp } from 'lucide-react';
import MusicPlayer from './MusicPlayer';
import ReviewsRatingWidget from './ReviewsRatingWidget';
import SendReviewInviteModal from './SendReviewInviteModal';
import { useAdmin } from '@/hooks/useAdmin';

const Footer = () => {
  const { isAdmin } = useAdmin();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-secondary/70 dark:bg-secondary/10 py-8 border-t border-foreground/15 dark:border-border">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="mb-2 md:mb-0">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Kirk Larsen I. Cordero. All rights reserved.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <ReviewsRatingWidget />
            {isAdmin && <SendReviewInviteModal />}
            <div className="hidden md:flex">
              <MusicPlayer />
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-6">
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="p-2 bg-accent text-accent-foreground rounded-full hover:bg-opacity-90 transition-all"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
