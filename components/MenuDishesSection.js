"use client";

import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_MENU_DISHES,
  GALLERY_SECTIONS,
  MENU_DISH_CATEGORIES,
} from '../lib/galleryDefaults';
import { optimizeImageForUpload } from '../lib/clientImageOptimize';
import {
  GalleryCardEditOverlay,
  GalleryOwnerToolbar,
  ModalStyles,
  OwnerAuthModal,
  useManagedGallery,
} from './GalleryOwnerControls';

export default function MenuDishesSection() {
  const gallery = useManagedGallery(
    GALLERY_SECTIONS.MENU_DISHES,
    DEFAULT_MENU_DISHES
  );
  const [activeTab, setActiveTab] = useState('All');

  const dishes = gallery.photos;
  const categories = ['All', ...MENU_DISH_CATEGORIES];
  const filteredDishes =
    activeTab === 'All'
      ? dishes
      : dishes.filter((item) => item.category === activeTab);

  return (
    <div className="dishes-wrapper">
      <GalleryOwnerToolbar
        section={GALLERY_SECTIONS.MENU_DISHES}
        gallery={gallery}
        label="Edit Dishes"
        unlockButtonLabel="Edit / Add Dishes"
        addButtonLabel="Add New Dish"
      />

      <div className="category-tabs fade-in">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`tab-btn ${activeTab === cat ? 'active' : ''}`}
            onClick={() => setActiveTab(cat)}
          >
            {cat === 'All' ? `All (${dishes.length})` : cat}
          </button>
        ))}
      </div>

      {filteredDishes.length === 0 ? (
        <div className="empty-state fade-in">
          <h3>No dishes in this category yet.</h3>
        </div>
      ) : (
        <div className="menu-grid">
          {filteredDishes.map((item, idx) => {
            const fullIndex = dishes.findIndex(
              (d) => String(d.id) === String(item.id)
            );
            return (
              <div
                key={item.id}
                className="menu-card fade-in"
                style={{ animationDelay: `${(idx % 6) * 0.08}s` }}
              >
                {item.image ? (
                  <div className="menu-image-container">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      className="menu-image-img"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/brand-logo.jpg';
                      }}
                    />
                  </div>
                ) : (
                  <div className="menu-image-container placeholder">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/brand-logo.jpg"
                      alt="Jai Ganesh Logo"
                      className="menu-placeholder"
                    />
                  </div>
                )}

                {gallery.isOwner && gallery.editMode && (
                  <GalleryCardEditOverlay
                    photo={item}
                    index={fullIndex !== -1 ? fullIndex : idx}
                    total={dishes.length}
                    gallery={gallery}
                  />
                )}

                <div className="menu-content">
                  <div className="menu-card-header">
                    <h3>{item.name}</h3>
                    <span
                      className={`type-badge ${item.type === 'Non-Veg' ? 'non-veg' : 'veg'}`}
                    >
                      {item.type || 'Veg'}
                    </span>
                  </div>
                  <p className="menu-desc">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {gallery.authModalOpen && (
        <OwnerAuthModal
          authConfigured={gallery.authConfigured}
          onClose={() => gallery.setAuthModalOpen(false)}
          onSuccess={gallery.handleAuthSuccess}
        />
      )}

      {gallery.uploadModalOpen && (
        <DishFormModal
          mode="add"
          storageConfigured={gallery.storageConfigured}
          onClose={() => gallery.setUploadModalOpen(false)}
          onSaved={(nextDishes, nextHidden) => {
            if (Array.isArray(nextDishes)) gallery.setPhotos(nextDishes);
            if (typeof nextHidden === 'number') gallery.setHiddenCount(nextHidden);
            gallery.setUploadModalOpen(false);
          }}
        />
      )}

      {gallery.editingPhoto && (
        <DishFormModal
          mode="edit"
          dish={gallery.editingPhoto}
          storageConfigured={gallery.storageConfigured}
          onClose={() => gallery.setEditingPhoto(null)}
          onSaved={(nextDishes, nextHidden) => {
            if (Array.isArray(nextDishes)) gallery.setPhotos(nextDishes);
            if (typeof nextHidden === 'number') gallery.setHiddenCount(nextHidden);
            gallery.setEditingPhoto(null);
          }}
        />
      )}

      <style jsx>{`
        .dishes-wrapper {
          width: 100%;
        }

        .category-tabs {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
          margin-bottom: 48px;
        }

        .tab-btn {
          background: transparent;
          border: 1px solid rgba(194, 155, 87, 0.3);
          padding: 10px 22px;
          border-radius: 2px;
          font-family: var(--font-sans);
          font-weight: 600;
          font-size: 0.84rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-muted);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tab-btn:hover,
        .tab-btn.active {
          background-color: var(--accent-gold);
          color: var(--bg-deep);
          border-color: var(--accent-gold);
        }

        .menu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 32px;
        }

        .menu-card {
          background: var(--bg-primary);
          border-radius: 8px;
          border: 1px solid rgba(194, 155, 87, 0.14);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .menu-image-container {
          width: 100%;
          height: 200px;
          overflow: hidden;
          border-bottom: 1px solid rgba(194, 155, 87, 0.12);
        }

        .menu-image-container.placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--bg-secondary);
        }

        .menu-placeholder {
          width: 80px;
          height: 80px;
          opacity: 0.5;
          border-radius: 8px;
        }

        .menu-image-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .menu-card:hover .menu-image-img {
          transform: scale(1.05);
        }

        .menu-content {
          padding: 24px;
          position: relative;
          z-index: 2;
          background: var(--bg-primary);
          flex: 1;
        }

        .menu-card:hover {
          transform: translateY(-5px);
          border-color: rgba(194, 155, 87, 0.45);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
        }

        .menu-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
          gap: 15px;
        }

        .menu-card h3 {
          font-family: var(--font-serif);
          font-size: 1.35rem;
          color: var(--warm-ivory);
          margin: 0;
          line-height: 1.3;
        }

        .type-badge {
          font-family: var(--font-sans);
          font-size: 0.65rem;
          padding: 4px 8px;
          border-radius: 2px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          flex-shrink: 0;
        }

        .type-badge.veg {
          background-color: rgba(67, 160, 71, 0.1);
          color: #81c784;
          border: 1px solid rgba(129, 199, 132, 0.3);
        }

        .type-badge.non-veg {
          background-color: rgba(229, 57, 53, 0.1);
          color: #e57373;
          border: 1px solid rgba(229, 115, 115, 0.3);
        }

        .menu-desc {
          color: var(--warm-ivory-dim);
          font-size: 0.94rem;
          line-height: 1.6;
          margin: 0;
        }

        .empty-state {
          text-align: center;
          padding: 50px;
          color: var(--text-muted);
          font-family: var(--font-serif);
          font-size: 1.35rem;
        }
      `}</style>
    </div>
  );
}

function DishFormModal({ mode, dish, storageConfigured, onClose, onSaved }) {
  const isEdit = mode === 'edit' && Boolean(dish);
  const fileInputRef = useRef(null);

  const [name, setName] = useState(dish?.name || '');
  const [category, setCategory] = useState(dish?.category || 'Main Course');
  const [type, setType] = useState(dish?.type === 'Non-Veg' ? 'Non-Veg' : 'Veg');
  const [description, setDescription] = useState(dish?.description || '');
  const [placement, setPlacement] = useState('start');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [clearExistingImage, setClearExistingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handlePickPhoto = (fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    if (!file.type?.startsWith('image/')) {
      setError('Please select a valid JPG, PNG, or WebP image file.');
      return;
    }
    setError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setClearExistingImage(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setSelectedFile(null);
    if (isEdit && dish?.image) {
      setClearExistingImage(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter a dish name.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (selectedFile) {
        const optimizedFile = await optimizeImageForUpload(selectedFile);
        const formData = new FormData();
        formData.append('file', optimizedFile);
        formData.append('section', GALLERY_SECTIONS.MENU_DISHES);
        formData.append('title', cleanName);
        formData.append('category', category);
        formData.append('type', type);
        formData.append('description', description.trim());
        formData.append('placement', placement);
        if (isEdit) {
          formData.append('replaceId', String(dish.id));
        }

        const res = await fetch('/api/gallery/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Could not save dish.');
        }
        onSaved(data.photos, data.hiddenCount);
        return;
      }

      const payload = isEdit
        ? {
            section: GALLERY_SECTIONS.MENU_DISHES,
            action: 'update',
            id: dish.id,
            updates: {
              name: cleanName,
              category,
              type,
              description: description.trim(),
              clearImage: clearExistingImage,
            },
          }
        : {
            section: GALLERY_SECTIONS.MENU_DISHES,
            action: 'create',
            placement,
            item: {
              name: cleanName,
              category,
              type,
              description: description.trim(),
            },
          };

      const res = await fetch('/api/gallery', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not save dish.');
      }
      onSaved(data.photos, data.hiddenCount);
    } catch (err) {
      setError(err.message || 'Could not save dish.');
    } finally {
      setSaving(false);
    }
  };

  const shownPhoto = previewUrl || (!clearExistingImage ? dish?.image : '');

  return (
    <div
      className="jg-modal-backdrop"
      onClick={() => !saving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? 'Edit Dish' : 'Add New Dish'}
    >
      <div className="jg-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="jg-modal-close"
          onClick={() => !saving && onClose()}
          aria-label="Close"
        >
          ✕
        </button>

        <span className="jg-modal-badge">Signature Dishes</span>
        <h3 className="jg-modal-title">
          {isEdit ? 'Update Dish Details' : 'Add New Dish'}
        </h3>

        {!storageConfigured && (
          <div className="jg-modal-warn">
            Vercel Blob Storage is not connected yet. Connect a <strong>Public Blob Store</strong> in Vercel Dashboard → Storage to save dish changes live.
          </div>
        )}

        {error && <div className="jg-modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="jg-field">
            <label>Dish Photo (Optional)</label>
            <input
              ref={fileInputRef}
              id="jg-dish-photo-input"
              type="file"
              accept="image/*"
              className="dish-file-hidden"
              onChange={(e) => handlePickPhoto(e.target.files)}
              disabled={saving}
            />
            {shownPhoto ? (
              <div className="dish-photo-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={shownPhoto} alt={name || 'Dish preview'} />
                <div className="dish-photo-btns">
                  <label htmlFor="jg-dish-photo-input" className="dish-photo-btn">
                    Change Photo
                  </label>
                  <button
                    type="button"
                    className="dish-photo-btn remove"
                    onClick={handleRemovePreview}
                    disabled={saving}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label htmlFor="jg-dish-photo-input" className="dish-photo-picker">
                + Upload Dish Photo (optional)
              </label>
            )}
          </div>

          <div className="jg-field">
            <label htmlFor="jg-dish-name">Dish Name</label>
            <input
              id="jg-dish-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Special Kalyana Mutton Biryani"
              required
              disabled={saving}
            />
          </div>

          <div className="dish-row-2">
            <div className="jg-field">
              <label htmlFor="jg-dish-cat">Category</label>
              <select
                id="jg-dish-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={saving}
              >
                {MENU_DISH_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="jg-field">
              <label>Food Type</label>
              <div className="diet-toggle">
                <button
                  type="button"
                  className={`diet-pill veg ${type === 'Veg' ? 'active' : ''}`}
                  onClick={() => setType('Veg')}
                  disabled={saving}
                >
                  Veg
                </button>
                <button
                  type="button"
                  className={`diet-pill non-veg ${type === 'Non-Veg' ? 'active' : ''}`}
                  onClick={() => setType('Non-Veg')}
                  disabled={saving}
                >
                  Non-Veg
                </button>
              </div>
            </div>
          </div>

          {!isEdit && (
            <div className="jg-field">
              <label htmlFor="jg-dish-place">Where should this dish appear?</label>
              <select
                id="jg-dish-place"
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                disabled={saving}
              >
                <option value="start">At the top (show first)</option>
                <option value="end">At the end of the menu</option>
              </select>
            </div>
          )}

          <div className="jg-field">
            <label htmlFor="jg-dish-desc">Description</label>
            <textarea
              id="jg-dish-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ingredients, accompaniments, or preparation style..."
              disabled={saving}
            />
          </div>

          <div className="jg-modal-actions">
            <button
              type="button"
              className="jg-btn-cancel"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="jg-btn-gold" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Dish' : 'Add Dish'}
            </button>
          </div>
        </form>
      </div>

      <ModalStyles />
      <style jsx>{`
        .dish-file-hidden {
          display: none;
        }
        .dish-photo-picker {
          display: block;
          padding: 14px;
          border-radius: 8px;
          border: 1px dashed rgba(212, 175, 55, 0.5);
          background: rgba(212, 175, 55, 0.06);
          color: var(--accent-gold-light);
          text-align: center;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
        }
        .dish-photo-preview {
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid rgba(212, 175, 55, 0.35);
          background: #160a21;
        }
        .dish-photo-preview img {
          width: 100%;
          height: 150px;
          object-fit: cover;
          display: block;
        }
        .dish-photo-btns {
          display: flex;
          gap: 8px;
          padding: 8px;
          background: rgba(255, 255, 255, 0.04);
        }
        .dish-photo-btn {
          flex: 1;
          text-align: center;
          padding: 6px 10px;
          border-radius: 6px;
          border: 1px solid rgba(212, 175, 55, 0.35);
          background: transparent;
          color: var(--accent-gold-light);
          font-size: 0.78rem;
          font-weight: 600;
          cursor: pointer;
        }
        .dish-photo-btn.remove {
          border-color: rgba(248, 113, 113, 0.5);
          color: #fecaca;
        }
        .dish-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .diet-toggle {
          display: flex;
          gap: 8px;
        }
        .diet-pill {
          flex: 1;
          padding: 10px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.05);
          color: var(--warm-ivory-dim);
          font-size: 0.84rem;
          font-weight: 700;
          cursor: pointer;
        }
        .diet-pill.veg.active {
          background: rgba(67, 160, 71, 0.25);
          border-color: #81c784;
          color: #a5d6a7;
        }
        .diet-pill.non-veg.active {
          background: rgba(229, 57, 53, 0.25);
          border-color: #e57373;
          color: #ef9a9a;
        }
        @media (max-width: 520px) {
          .dish-row-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
