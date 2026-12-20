"use client";

import { useEffect, useState } from 'react';
import {
  DEFAULT_EXPERIENCE_PHOTOS,
  GALLERY_SECTIONS,
} from '../lib/galleryDefaults';
import {
  GalleryCardEditOverlay,
  GalleryOwnerModals,
  GalleryOwnerToolbar,
  useManagedGallery,
} from './GalleryOwnerControls';

export default function ExperienceGallery() {
  const gallery = useManagedGallery(
    GALLERY_SECTIONS.EXPERIENCE,
    DEFAULT_EXPERIENCE_PHOTOS
  );
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    if (!selectedPhoto) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedPhoto(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedPhoto]);

  const photos = gallery.photos;

  return (
    <div className="experience-gallery-wrapper">
      <GalleryOwnerToolbar
        section={GALLERY_SECTIONS.EXPERIENCE}
        gallery={gallery}
      />

      {photos.length === 0 ? (
        <div className="gallery-state">
          No photos in this gallery yet. Click <strong>+ Add New Images</strong> above to add photos.
        </div>
      ) : (
        <div className="masonry-gallery">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="gallery-item fade-in"
              style={{ animationDelay: `${(index % 6) * 0.1}s` }}
              onClick={() => setSelectedPhoto(photo)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={photo.altText || 'Jai Ganesh Event'}
                loading="lazy"
                style={{ objectPosition: photo.objectPosition || 'center 20%' }}
                onError={(e) => {
                  if (photo.fallbackUrl && e.currentTarget.src !== photo.fallbackUrl) {
                    e.currentTarget.src = photo.fallbackUrl;
                  }
                }}
              />

              {gallery.isOwner && gallery.editMode && (
                <GalleryCardEditOverlay
                  photo={photo}
                  index={index}
                  total={photos.length}
                  gallery={gallery}
                />
              )}

              <div className="gallery-hover-label">
                <span>{photo.altText?.split('—')[0]?.trim() || 'Jai Ganesh Event'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPhoto && (
        <div className="lightbox" onClick={() => setSelectedPhoto(null)}>
          <button
            className="lightbox-close"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close image preview"
          >
            ✕
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={selectedPhoto.url}
            alt={selectedPhoto.altText || 'Jai Ganesh Event'}
            className="lightbox-img"
            onClick={(e) => e.stopPropagation()}
            onError={(e) => {
              if (
                selectedPhoto.fallbackUrl &&
                e.currentTarget.src !== selectedPhoto.fallbackUrl
              ) {
                e.currentTarget.src = selectedPhoto.fallbackUrl;
              }
            }}
          />
        </div>
      )}

      <GalleryOwnerModals
        section={GALLERY_SECTIONS.EXPERIENCE}
        gallery={gallery}
      />

      <style jsx>{`
        .experience-gallery-wrapper {
          margin-top: 40px;
        }

        .gallery-state {
          text-align: center;
          padding: 60px 20px;
          color: var(--warm-ivory-dim);
          font-size: 1.1rem;
        }

        .gallery-state.error {
          color: #ff6b6b;
        }

        .masonry-gallery {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          grid-auto-flow: dense;
          gap: 20px;
          grid-auto-rows: 250px;
        }

        .gallery-item {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
          transition: transform 0.4s ease, box-shadow 0.4s ease;
        }

        .gallery-item:nth-child(even) {
          grid-row: span 2;
        }

        .gallery-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease;
        }

        .gallery-item:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(194, 155, 87, 0.4);
        }

        .gallery-item:hover img {
          transform: scale(1.05);
        }

        .gallery-hover-label {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(10, 5, 20, 0.9) 0%, transparent 100%);
          padding: 20px 16px 14px;
          opacity: 0;
          transition: opacity 0.35s ease;
        }

        .gallery-hover-label span {
          color: var(--warm-ivory);
          font-family: var(--font-serif);
          font-size: 1rem;
          letter-spacing: 0.3px;
        }

        .gallery-item:hover .gallery-hover-label {
          opacity: 1;
        }

        .lightbox {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(10, 5, 15, 0.95);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(5px);
        }

        .lightbox-close {
          position: absolute;
          top: 30px;
          right: 40px;
          background: none;
          border: none;
          color: var(--warm-ivory);
          font-size: 2rem;
          cursor: pointer;
          z-index: 10000;
          transition: color 0.3s ease;
        }

        .lightbox-close:hover {
          color: var(--accent-gold);
        }

        .lightbox-img {
          max-width: 90%;
          max-height: 90vh;
          object-fit: contain;
          border-radius: 4px;
          box-shadow: 0 0 40px rgba(0, 0, 0, 0.8);
        }

        @media (max-width: 768px) {
          .masonry-gallery {
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            grid-auto-rows: 200px;
          }
        }

        @media (max-width: 480px) {
          .masonry-gallery {
            grid-template-columns: 1fr;
            grid-auto-rows: 250px;
          }
          .gallery-item:nth-child(even) {
            grid-row: span 1;
          }
        }
      `}</style>
    </div>
  );
}
