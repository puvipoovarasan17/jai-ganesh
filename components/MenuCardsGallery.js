"use client";

import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_MENU_CARDS,
  GALLERY_SECTIONS,
  MENU_CARD_CATEGORIES,
} from '../lib/galleryDefaults';
import {
  GalleryCardEditOverlay,
  GalleryOwnerModals,
  GalleryOwnerToolbar,
  useManagedGallery,
} from './GalleryOwnerControls';

export default function MenuCardsGallery() {
  const gallery = useManagedGallery(
    GALLERY_SECTIONS.MENU_CARDS,
    DEFAULT_MENU_CARDS
  );
  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const cards = gallery.photos;
  const filteredCards =
    activeCategory === 'all'
      ? cards
      : cards.filter((c) => c.categoryKey === activeCategory);

  const currentCard =
    lightboxIndex !== null && lightboxIndex < filteredCards.length
      ? filteredCards[lightboxIndex]
      : null;

  const isLightboxOpen = Boolean(currentCard);

  useEffect(() => {
    if (!isLightboxOpen || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isLightboxOpen]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const nextCard = useCallback(() => {
    if (lightboxIndex === null || filteredCards.length === 0) return;
    setLightboxIndex((prev) => (prev + 1) % filteredCards.length);
  }, [lightboxIndex, filteredCards.length]);

  const prevCard = useCallback(() => {
    if (lightboxIndex === null || filteredCards.length === 0) return;
    setLightboxIndex(
      (prev) => (prev - 1 + filteredCards.length) % filteredCards.length
    );
  }, [lightboxIndex, filteredCards.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextCard();
      if (e.key === 'ArrowLeft') prevCard();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, closeLightbox, nextCard, prevCard]);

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
    if (distance > 50) nextCard();
    if (distance < -50) prevCard();
  };

  return (
    <div className="menu-cards-wrapper">
      <GalleryOwnerToolbar
        section={GALLERY_SECTIONS.MENU_CARDS}
        gallery={gallery}
        label="Edit Cards"
        unlockButtonLabel="Edit / Add Menu Cards"
        addButtonLabel="Add Menu Card Images"
      />

      <div className="menu-card-filters fade-in">
        {MENU_CARD_CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => {
              setActiveCategory(cat.key);
              setLightboxIndex(null);
            }}
            className={`mc-filter-btn ${activeCategory === cat.key ? 'active' : ''}`}
            aria-pressed={activeCategory === cat.key}
          >
            {cat.key === 'all' ? `${cat.label} (${cards.length})` : cat.label}
          </button>
        ))}
      </div>

      {filteredCards.length === 0 ? (
        <div className="mc-empty">No menu cards in this category yet.</div>
      ) : (
        <div className="menu-cards-grid">
          {filteredCards.map((card, index) => {
            const fullIndex = cards.findIndex(
              (c) => String(c.id) === String(card.id)
            );
            return (
              <div
                key={card.id}
                className="menu-card-tile fade-in"
                onClick={() => setLightboxIndex(index)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setLightboxIndex(index);
                }}
                aria-label={`View ${card.title}`}
              >
                <div className="mc-image-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.url}
                    alt={card.alt || card.title}
                    loading={index < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="mc-img"
                  />

                  {gallery.isOwner && gallery.editMode ? (
                    <GalleryCardEditOverlay
                      photo={card}
                      index={fullIndex !== -1 ? fullIndex : index}
                      total={cards.length}
                      gallery={gallery}
                    />
                  ) : (
                    card.tag && <span className="mc-id-badge">{card.tag}</span>
                  )}

                  <div className="mc-zoom-pill">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>View Full Card</span>
                  </div>
                </div>

                <div className="mc-caption">
                  <span className="mc-category">{card.category}</span>
                  <h3 className="mc-title">{card.title}</h3>
                  {card.description && <p className="mc-desc">{card.description}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {currentCard && (
        <div
          className="mc-lightbox-backdrop"
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Menu Card Full View"
        >
          <div className="mc-lb-header" onClick={(e) => e.stopPropagation()}>
            <div className="mc-lb-counter">
              <span className="mc-lb-curr">{lightboxIndex + 1}</span>
              <span className="mc-lb-sep">/</span>
              <span>{filteredCards.length}</span>
            </div>
            <button
              type="button"
              className="mc-lb-close"
              onClick={closeLightbox}
              aria-label="Close menu card preview"
            >
              ✕
            </button>
          </div>

          <button
            type="button"
            className="mc-lb-nav prev"
            onClick={(e) => {
              e.stopPropagation();
              prevCard();
            }}
            aria-label="Previous menu card"
          >
            ‹
          </button>

          <button
            type="button"
            className="mc-lb-nav next"
            onClick={(e) => {
              e.stopPropagation();
              nextCard();
            }}
            aria-label="Next menu card"
          >
            ›
          </button>

          <div className="mc-lb-body" onClick={(e) => e.stopPropagation()}>
            <div className="mc-lb-img-box">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentCard.url}
                alt={currentCard.alt || currentCard.title}
                className="mc-lb-img"
              />
            </div>
            <div className="mc-lb-meta">
              <span className="mc-category">
                {currentCard.category} {currentCard.tag ? `• ${currentCard.tag}` : ''}
              </span>
              <h3>{currentCard.title}</h3>
              {currentCard.description && <p>{currentCard.description}</p>}
            </div>
          </div>
        </div>
      )}

      <GalleryOwnerModals
        section={GALLERY_SECTIONS.MENU_CARDS}
        gallery={gallery}
      />

      <style jsx>{`
        .menu-cards-wrapper {
          width: 100%;
        }

        .menu-card-filters {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          margin-bottom: 36px;
        }

        .mc-filter-btn {
          background: rgba(45, 22, 69, 0.65);
          color: var(--warm-ivory-dim);
          border: 1px solid rgba(212, 175, 55, 0.28);
          border-radius: 30px;
          padding: 9px 18px;
          font-family: var(--font-sans);
          font-size: 0.82rem;
          font-weight: 500;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .mc-filter-btn:hover {
          border-color: var(--accent-gold);
          color: var(--warm-ivory);
        }

        .mc-filter-btn.active {
          background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dark) 100%);
          color: var(--bg-deep);
          border-color: var(--accent-gold-light);
          font-weight: 700;
          box-shadow: 0 4px 14px rgba(212, 175, 55, 0.3);
        }

        .mc-empty {
          text-align: center;
          padding: 50px 20px;
          color: var(--warm-ivory-dim);
        }

        .menu-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
          gap: 26px;
        }

        .menu-card-tile {
          background: var(--bg-primary);
          border: 1px solid rgba(212, 175, 55, 0.24);
          border-radius: 14px;
          overflow: hidden;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42);
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .menu-card-tile:hover {
          transform: translateY(-5px);
          border-color: var(--accent-gold);
          box-shadow: 0 18px 38px rgba(0, 0, 0, 0.58), 0 0 22px rgba(212, 175, 55, 0.16);
        }

        .mc-image-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 3 / 4.25;
          background: #fcf8e8;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          border-bottom: 1px solid rgba(212, 175, 55, 0.25);
        }

        .mc-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          transition: transform 0.35s ease;
        }

        .menu-card-tile:hover .mc-img {
          transform: scale(1.02);
        }

        .mc-id-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(22, 10, 33, 0.88);
          border: 1px solid rgba(212, 175, 55, 0.6);
          color: var(--accent-gold-light);
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.6px;
          backdrop-filter: blur(4px);
        }

        .mc-zoom-pill {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%) translateY(6px);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(22, 10, 33, 0.9);
          border: 1px solid var(--accent-gold);
          color: var(--accent-gold-light);
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.74rem;
          font-weight: 600;
          opacity: 0;
          transition: opacity 0.25s ease, transform 0.25s ease;
          white-space: nowrap;
        }

        .menu-card-tile:hover .mc-zoom-pill {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }

        .mc-caption {
          padding: 18px 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          flex: 1;
        }

        .mc-category {
          font-family: var(--font-sans);
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--accent-gold);
        }

        .mc-title {
          font-family: var(--font-serif);
          font-size: 1.15rem;
          color: var(--warm-ivory);
          margin: 0;
          line-height: 1.3;
        }

        .mc-desc {
          font-size: 0.84rem;
          color: var(--warm-ivory-dim);
          line-height: 1.45;
          margin: 0;
        }

        /* Lightbox */
        .mc-lightbox-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(10, 4, 18, 0.95);
          backdrop-filter: blur(10px);
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .mc-lb-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          padding: 18px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 100001;
        }

        .mc-lb-counter {
          background: rgba(45, 22, 69, 0.78);
          border: 1px solid rgba(212, 175, 55, 0.35);
          color: var(--warm-ivory);
          padding: 6px 15px;
          border-radius: 999px;
          font-size: 0.9rem;
        }

        .mc-lb-curr {
          color: var(--accent-gold);
          font-weight: 700;
        }

        .mc-lb-sep {
          margin: 0 6px;
          color: var(--warm-ivory-dim);
        }

        .mc-lb-close {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid rgba(212, 175, 55, 0.4);
          background: rgba(45, 22, 69, 0.8);
          color: var(--warm-ivory);
          font-size: 1.2rem;
          cursor: pointer;
        }

        .mc-lb-close:hover {
          background: var(--accent-gold);
          color: var(--bg-deep);
        }

        .mc-lb-nav {
          position: fixed;
          top: 50%;
          transform: translateY(-50%);
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 1px solid rgba(212, 175, 55, 0.4);
          background: rgba(45, 22, 69, 0.85);
          color: var(--warm-ivory);
          font-size: 1.9rem;
          line-height: 1;
          cursor: pointer;
          z-index: 100001;
        }

        .mc-lb-nav:hover {
          background: var(--accent-gold);
          color: var(--bg-deep);
        }

        .mc-lb-nav.prev {
          left: 18px;
        }

        .mc-lb-nav.next {
          right: 18px;
        }

        .mc-lb-body {
          max-width: 920px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 100000;
        }

        .mc-lb-img-box {
          max-width: 90vw;
          max-height: 76vh;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(212, 175, 55, 0.4);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
          background: #fcf8e8;
        }

        .mc-lb-img {
          max-width: 90vw;
          max-height: 76vh;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
        }

        .mc-lb-meta {
          margin-top: 14px;
          text-align: center;
          max-width: 720px;
        }

        .mc-lb-meta h3 {
          color: var(--warm-ivory);
          font-family: var(--font-serif);
          font-size: 1.25rem;
          margin: 4px 0;
        }

        .mc-lb-meta p {
          color: var(--warm-ivory-dim);
          font-size: 0.88rem;
          margin: 0;
        }

        @media (max-width: 768px) {
          .menu-cards-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 14px;
          }
          .mc-zoom-pill {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
            padding: 5px 10px;
            font-size: 0.7rem;
          }
          .mc-lb-nav {
            width: 38px;
            height: 38px;
            font-size: 1.5rem;
          }
          .mc-lb-nav.prev {
            left: 8px;
          }
          .mc-lb-nav.next {
            right: 8px;
          }
        }

        @media (max-width: 480px) {
          .menu-cards-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }
        }
      `}</style>
    </div>
  );
}
