import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PORTFOLIO_PAGE, imagePath, type FeaturedProject } from '@/content/portfolio';

/* The big shot of a featured project; a click opens the full file so the interface can be read. */
const PortfolioLightbox = ({ project }: { project: FeaturedProject }) => {
  const { image, title } = project;
  const height = (image.full * 10) / 16;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`${PORTFOLIO_PAGE.zoom}: ${title}`}
          className="group block w-full cursor-zoom-in text-left"
        >
          <img
            src={imagePath(image, 'small')}
            srcSet={`${imagePath(image, 'small')} 800w, ${imagePath(image, 'full')} ${image.full}w`}
            sizes="(min-width: 1024px) 820px, 100vw"
            alt={image.alt}
            width={image.full}
            height={height}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full rounded-xl border border-border transition-colors group-hover:border-foreground"
          />
          <span className="label mt-3 block text-muted-foreground">{PORTFOLIO_PAGE.zoom}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-[min(96vw,1600px)] gap-0 rounded-2xl p-3 pt-12 sm:rounded-2xl sm:p-4 sm:pt-12">
        <DialogTitle className="sr-only">{title}</DialogTitle>
        <DialogDescription className="sr-only">{image.alt}</DialogDescription>
        <img
          src={imagePath(image, 'full')}
          alt=""
          width={image.full}
          height={height}
          className="mx-auto block h-auto max-h-[calc(100dvh-7rem)] w-auto max-w-full rounded-xl"
        />
      </DialogContent>
    </Dialog>
  );
};

export default PortfolioLightbox;
