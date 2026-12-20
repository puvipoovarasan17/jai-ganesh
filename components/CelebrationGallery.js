"use client";

import { useState, useEffect, useCallback } from 'react';
import {
  CELEBRATION_CATEGORIES,
  DEFAULT_CELEBRATION_PHOTOS,
  GALLERY_SECTIONS,
} from '../lib/galleryDefaults';
import {
  GalleryCardEditOverlay,
  GalleryOwnerModals,
  GalleryOwnerToolbar,
  useManagedGallery,
} from './GalleryOwnerControls';

export const CELEBRATION_PHOTOS = DEFAULT_CELEBRATION_PHOTOS;

export default function CelebrationGallery() {
  const gallery = useManagedGallery(
    GALLERY_SECTIONS.CELEBRATIONS,
    DEFAULT_CELEBRATION_PHOTOS
  );
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const photos = gallery.photos;
  const filteredPhotos =
    activeCategory === 'all'
      ? photos
      : photos.filter((p) => p.categoryKey === activeCategory);

  const currentPhoto =
    lightboxIndex !== null && lightboxIndex < filteredPhotos.length
      ? filteredPhotos[lightboxIndex]
      : null;

  const isLightboxOpen = Boolean(currentPhoto);

  useEffect(() => {
    if (!isLightboxOpen || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isLightboxOpen]);

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const nextPhoto = useCallback(() => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex((prev) => (prev + 1) % filteredPhotos.length);
  }, [lightboxIndex, filteredPhotos.length]);

  const prevPhoto = useCallback(() => {
    if (lightboxIndex === null || filteredPhotos.length === 0) return;
    setLightboxIndex(
      (prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  }, [lightboxIndex, filteredPhotos.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, closeLightbox, nextPhoto, prevPhoto]);

  // Touch swipe handling
  const handleTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    if (isLeftSwipe) nextPhoto();
    if (isRightSwipe) prevPhoto();
  };

  const scrollToGallery = () => {
    const el = document.getElementById('portfolio-gallery');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="celebration-gallery-container" id="portfolio-gallery">
      <GalleryOwnerToolbar
        section={GALLERY_SECTIONS.CELEBRATIONS}
        gallery={gallery}
      />

      {/* Category Filter Tabs */}
      <div className="gallery-filters fade-in">
        {CELEBRATION_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            onClick={() => {
              setActiveCategory(cat.key);
              setLightboxIndex(null);
            }}
            className={`filter-btn ${activeCategory === cat.key ? 'active' : ''}`}
            aria-pressed={activeCategory === cat.key}
          >
            {cat.key === 'all' ? `${cat.label} (${photos.length})` : cat.label}
          </button>
        ))}
      </div>

      {/* Masonry-Style Gallery Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="empty-category-box">
          No photos in this category yet.
        </div>
      ) : (
        <div className="portfolio-grid">
          {filteredPhotos.map((photo, index) => {
            const isFeatured =
              photo.gridSpan === 'featured' && activeCategory === 'all';
            const isTall = photo.gridSpan === 'tall';
            const isWide = photo.gridSpan === 'wide';

            let itemClass = 'gallery-card standard';
            if (isFeatured) itemClass = 'gallery-card featured';
            else if (isTall) itemClass = 'gallery-card tall';
            else if (isWide) itemClass = 'gallery-card wide';

            const fullIndex = photos.findIndex(
              (p) => String(p.id) === String(photo.id)
            );

            return (
              <div
                key={photo.id}
                className={`${itemClass} fade-in`}
                onClick={() => openLightbox(index)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openLightbox(index);
                }}
                aria-label={`View ${photo.title}`}
              >
                <div className="image-wrapper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.alt || photo.title}
                    loading={index < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    style={
                      photo.objectPosition
                        ? { objectPosition: photo.objectPosition }
                        : undefined
                    }
                    onError={(e) => {
                      if (
                        photo.fallbackUrl &&
                        e.target.src !== photo.fallbackUrl
                      ) {
                        e.target.src = photo.fallbackUrl;
                      }
                    }}
                    className="gallery-img"
                  />

                  {gallery.isOwner && gallery.editMode && (
                    <GalleryCardEditOverlay
                      photo={photo}
                      index={fullIndex !== -1 ? fullIndex : index}
                      total={photos.length}
                      gallery={gallery}
                    />
                  )}

                  {/* Subtle Hover Overlay */}
                  <div className="hover-overlay">
                    {!(gallery.isOwner && gallery.editMode) ? (
                      <div className="hover-top">
                        <span className="category-badge">{photo.tag}</span>
                        <span className="photo-num">#{index + 1}</span>
                      </div>
                    ) : (
                      <div />
                    )}

                    <div className="hover-action">
                      <span className="action-icon" aria-hidden="true">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      </span>
                      <span className="action-text">View Celebration</span>
                    </div>

                    <div className="hover-bottom">
                      <h3 className="hover-title">{photo.title}</h3>
                      <p className="hover-desc">{photo.description}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Gallery Action Footer */}
      <div className="gallery-footer-actions text-center fade-in">
        <button
          onClick={scrollToGallery}
          className="btn-primary gallery-cta-btn"
        >
          Explore Our Celebrations
        </button>
        <div className="gallery-cta-links">
          <a href="tel:9941813565" className="btn-outline-gold">
            Call 9941813565
          </a>
          <a
            href="https://wa.me/919941813565?text=Hi%20Jai%20Ganesh%20Catering%2C%20I%20saw%20your%20celebrations%20gallery%20and%20would%20like%20to%20inquire%20for%20an%20event."
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp-cta"
          >
            WhatsApp Us
          </a>
        </div>
      </div>

      {/* Lightbox Modal */}
      {currentPhoto && (
        <div
          className="lightbox-backdrop"
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Celebration Image Lightbox"
        >
          {/* Lightbox Header / Controls */}
          <div className="lightbox-header" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-counter">
              <span className="counter-current">{lightboxIndex + 1}</span>
              <span className="counter-sep">/</span>
              <span className="counter-total">{filteredPhotos.length}</span>
            </div>

            <button
              className="lightbox-close-btn"
              onClick={closeLightbox}
              aria-label="Close lightbox"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Navigation Controls */}
          <button
            className="lightbox-nav-btn prev"
            onClick={(e) => {
              e.stopPropagation();
              prevPhoto();
            }}
            aria-label="Previous image"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>

          <button
            className="lightbox-nav-btn next"
            onClick={(e) => {
              e.stopPropagation();
              nextPhoto();
            }}
            aria-label="Next image"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>

          {/* Lightbox Content */}
          <div className="lightbox-body" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-image-box">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentPhoto.url}
                alt={currentPhoto.alt || currentPhoto.title}
                className="lightbox-image"
                onError={(e) => {
                  if (
                    currentPhoto.fallbackUrl &&
                    e.target.src !== currentPhoto.fallbackUrl
                  ) {
                    e.target.src = currentPhoto.fallbackUrl;
                  }
                }}
              />
            </div>

            <div className="lightbox-caption">
              <div className="caption-meta">
                <span className="caption-category">{currentPhoto.category}</span>
                <span className="caption-tag">{currentPhoto.tag}</span>
              </div>
              <h3 className="caption-title">{currentPhoto.title}</h3>
              <p className="caption-desc">{currentPhoto.description}</p>
            </div>
          </div>
        </div>
      )}

      <GalleryOwnerModals
        section={GALLERY_SECTIONS.CELEBRATIONS}
        gallery={gallery}
      />

      <style jsx>{`
        .celebration-gallery-container {
          width: 100%;
          position: relative;
        }

        .empty-category-box {
          text-align: center;
          padding: 50px 20px;
          color: var(--warm-ivory-dim);
          font-size: 1rem;
        }

        /* Filter Tabs */
        .gallery-filters {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 45px;
          padding: 0 10px;
        }

        .filter-btn {
          background: rgba(45, 22, 69, 0.6);
          color: var(--warm-ivory-dim);
          border: 1px solid rgba(212, 175, 55, 0.25);
          border-radius: 30px;
          padding: 10px 22px;
          font-family: var(--font-sans);
          font-size: 0.85rem;
          font-weight: 500;
          letter-spacing: 0.8px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .filter-btn:hover {
          background: rgba(92, 47, 130, 0.5);
          color: var(--warm-ivory);
          border-color: var(--accent-gold);
          transform: translateY(-2px);
        }

        .filter-btn.active {
          background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dark) 100%);
          color: var(--bg-deep);
          border-color: var(--accent-gold-light);
          font-weight: 700;
          box-shadow: 0 4px 15px rgba(212, 175, 55, 0.35);
        }

        /* Masonry Grid (4 columns desktop) */
        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-auto-rows: 240px;
          grid-auto-flow: dense;
          gap: 20px;
          margin-bottom: 50px;
        }

        /* Gallery Cards */
        .gallery-card {
          position: relative;
          border-radius: 14px;
          overflow: hidden;
          background: var(--bg-primary);
          border: 1px solid rgba(212, 175, 55, 0.18);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
          cursor: pointer;
          transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                      box-shadow 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94),
                      border-color 0.35s ease;
        }

        .gallery-card.featured {
          grid-column: span 2;
          grid-row: span 2;
        }

        .gallery-card.tall {
          grid-row: span 2;
        }

        .gallery-card.wide {
          grid-column: span 2;
        }

        .gallery-card.standard {
          grid-column: span 1;
          grid-row: span 1;
        }

        .gallery-card:hover {
          transform: translateY(-4px);
          border-color: rgba(212, 175, 55, 0.65);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.6), 0 0 24px rgba(212, 175, 55, 0.18);
        }

        .image-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .gallery-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.45s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .gallery-card:hover .gallery-img {
          transform: scale(1.03);
        }

        /* Hover Overlay */
        .hover-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(18, 8, 28, 0.94) 0%,
            rgba(26, 12, 40, 0.6) 45%,
            rgba(26, 12, 40, 0.15) 100%
          );
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 20px;
          opacity: 0;
          transition: opacity 0.35s ease;
          pointer-events: none;
        }

        .gallery-card:hover .hover-overlay {
          opacity: 1;
        }

        .hover-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .category-badge {
          background: rgba(212, 175, 55, 0.22);
          backdrop-filter: blur(4px);
          border: 1px solid rgba(212, 175, 55, 0.4);
          color: var(--accent-gold-light);
          padding: 4px 12px;
          border-radius: 20px;
          font-family: var(--font-sans);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .photo-num {
          color: rgba(255, 255, 255, 0.5);
          font-family: var(--font-serif);
          font-size: 0.85rem;
          font-style: italic;
        }

        .hover-action {
          align-self: center;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(22, 10, 33, 0.82);
          border: 1px solid var(--accent-gold);
          color: var(--accent-gold-light);
          padding: 8px 18px;
          border-radius: 30px;
          font-family: var(--font-sans);
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.8px;
          text-transform: uppercase;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
          transform: translateY(10px);
          transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .gallery-card:hover .hover-action {
          transform: translateY(0);
        }

        .action-icon {
          display: flex;
          align-items: center;
        }

        .hover-bottom {
          transform: translateY(6px);
          transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        .gallery-card:hover .hover-bottom {
          transform: translateY(0);
        }

        .hover-title {
          font-family: var(--font-serif);
          font-size: 1.15rem;
          font-weight: 600;
          color: var(--warm-ivory);
          line-height: 1.3;
          margin-bottom: 6px;
        }

        .featured .hover-title {
          font-size: 1.5rem;
        }

        .hover-desc {
          font-family: var(--font-sans);
          font-size: 0.8rem;
          color: var(--warm-ivory-dim);
          line-height: 1.4;
          margin-bottom: 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        /* Gallery Footer Actions */
        .gallery-footer-actions {
          margin-top: 20px;
          padding-top: 30px;
          border-top: 1px solid rgba(212, 175, 55, 0.15);
        }

        .gallery-cta-btn {
          display: inline-block;
          padding: 16px 40px;
          font-size: 0.95rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          font-weight: 700;
          cursor: pointer;
          background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dark) 100%);
          color: var(--bg-deep);
          border: 1px solid var(--accent-gold-light);
          border-radius: 4px;
          box-shadow: 0 6px 20px rgba(212, 175, 55, 0.3);
          transition: all 0.3s ease;
        }

        .gallery-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(212, 175, 55, 0.45);
        }

        .gallery-cta-links {
          display: flex;
          justify-content: center;
          gap: 16px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .btn-outline-gold {
          display: inline-flex;
          align-items: center;
          padding: 12px 26px;
          border: 1px solid rgba(212, 175, 55, 0.55);
          color: var(--accent-gold-light);
          border-radius: 4px;
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .btn-outline-gold:hover {
          background: rgba(212, 175, 55, 0.15);
          border-color: var(--accent-gold);
          color: var(--warm-ivory);
        }

        .btn-whatsapp-cta {
          display: inline-flex;
          align-items: center;
          padding: 12px 26px;
          border: 1px solid rgba(37, 211, 102, 0.55);
          color: #86efac;
          border-radius: 4px;
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .btn-whatsapp-cta:hover {
          background: rgba(37, 211, 102, 0.15);
          border-color: #25d366;
          color: #ffffff;
        }

        /* Lightbox Styles */
        .lightbox-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(12, 5, 20, 0.94);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: lightboxFadeIn 0.28s ease;
        }

        @keyframes lightboxFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .lightbox-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          padding: 20px 28px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 100001;
          background: linear-gradient(to bottom, rgba(12, 5, 20, 0.85) 0%, transparent 100%);
        }

        .lightbox-counter {
          font-family: var(--font-sans);
          font-size: 0.95rem;
          color: var(--warm-ivory);
          background: rgba(45, 22, 69, 0.7);
          border: 1px solid rgba(212, 175, 55, 0.3);
          padding: 6px 16px;
          border-radius: 20px;
          letter-spacing: 1px;
        }

        .counter-current {
          color: var(--accent-gold);
          font-weight: 700;
        }

        .counter-sep {
          margin: 0 6px;
          color: var(--warm-ivory-dim);
        }

        .lightbox-close-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(45, 22, 69, 0.75);
          border: 1px solid rgba(212, 175, 55, 0.4);
          color: var(--warm-ivory);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .lightbox-close-btn:hover {
          background: var(--accent-gold);
          color: var(--bg-deep);
          transform: rotate(90deg);
        }

        .lightbox-nav-btn {
          position: fixed;
          top: 50%;
          transform: translateY(-50%);
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: rgba(45, 22, 69, 0.8);
          border: 1px solid rgba(212, 175, 55, 0.4);
          color: var(--warm-ivory);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 100001;
          transition: all 0.25s ease;
        }

        .lightbox-nav-btn:hover {
          background: var(--accent-gold);
          color: var(--bg-deep);
          border-color: var(--accent-gold-light);
          box-shadow: 0 0 20px rgba(212, 175, 55, 0.4);
        }

        .lightbox-nav-btn.prev {
          left: 20px;
        }

        .lightbox-nav-btn.next {
          right: 20px;
        }

        .lightbox-body {
          position: relative;
          max-width: 1080px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 100000;
          animation: lightboxScaleUp 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        @keyframes lightboxScaleUp {
          from { transform: scale(0.94); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .lightbox-image-box {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          max-width: 90vw;
          max-height: 72vh;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(92, 47, 130, 0.4);
          border: 1px solid rgba(212, 175, 55, 0.3);
        }

        .lightbox-image {
          max-width: 90vw;
          max-height: 72vh;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
        }

        .lightbox-caption {
          margin-top: 16px;
          text-align: center;
          max-width: 750px;
          padding: 0 16px;
        }

        .caption-meta {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .caption-category {
          color: var(--accent-gold);
          font-family: var(--font-sans);
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .caption-tag {
          color: var(--warm-ivory-dim);
          font-family: var(--font-sans);
          font-size: 0.75rem;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .caption-title {
          font-family: var(--font-serif);
          font-size: 1.4rem;
          color: var(--warm-ivory);
          margin-bottom: 6px;
          line-height: 1.25;
        }

        .caption-desc {
          font-family: var(--font-sans);
          font-size: 0.9rem;
          color: var(--warm-ivory-dim);
          line-height: 1.45;
          margin-bottom: 0;
        }

        /* Responsive Layouts */
        @media (max-width: 1100px) {
          .portfolio-grid {
            grid-template-columns: repeat(3, 1fr);
            grid-auto-rows: 220px;
            gap: 16px;
          }
          .gallery-card.featured {
            grid-column: span 2;
            grid-row: span 2;
          }
          .gallery-card.wide {
            grid-column: span 2;
          }
        }

        @media (max-width: 768px) {
          .portfolio-grid {
            grid-template-columns: repeat(2, 1fr);
            grid-auto-rows: 210px;
            gap: 14px;
          }
          .gallery-card.featured {
            grid-column: span 2;
            grid-row: span 2;
          }
          .gallery-card.wide {
            grid-column: span 2;
          }
          .gallery-card.tall {
            grid-row: span 2;
          }
          .lightbox-nav-btn {
            width: 42px;
            height: 42px;
          }
          .lightbox-nav-btn.prev {
            left: 10px;
          }
          .lightbox-nav-btn.next {
            right: 10px;
          }
          .lightbox-image-box {
            max-height: 65vh;
          }
          .lightbox-image {
            max-height: 65vh;
          }
          .caption-title {
            font-size: 1.15rem;
          }
          .caption-desc {
            font-size: 0.8rem;
          }
        }

        @media (max-width: 520px) {
          .portfolio-grid {
            grid-template-columns: 1fr;
            grid-auto-rows: 270px;
            gap: 16px;
          }
          .gallery-card.featured,
          .gallery-card.tall,
          .gallery-card.wide,
          .gallery-card.standard {
            grid-column: span 1;
            grid-row: span 1;
          }
          .gallery-card.featured {
            height: 330px;
          }
          .hover-overlay {
            opacity: 1;
            background: linear-gradient(
              to top,
              rgba(18, 8, 28, 0.94) 0%,
              rgba(26, 12, 40, 0.4) 50%,
              transparent 100%
            );
          }
          .hover-action {
            transform: translateY(0);
            padding: 6px 14px;
            font-size: 0.72rem;
          }
          .gallery-filters {
            gap: 8px;
          }
          .filter-btn {
            padding: 8px 16px;
            font-size: 0.78rem;
          }
        }
      `}</style>
    </div>
  );
}
