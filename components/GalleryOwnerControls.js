"use client";

import { useEffect, useRef, useState } from 'react';
import {
  GALLERY_SECTIONS,
  getCategoriesForSection,
} from '../lib/galleryDefaults';
import {
  cleanTitleFromFilename,
  optimizeImageForUpload,
} from '../lib/clientImageOptimize';

const AUTH_EVENT_NAME = 'jg-owner-auth-changed';

const SECTION_LABELS = {
  [GALLERY_SECTIONS.EXPERIENCE]: 'Homepage Experience Gallery',
  [GALLERY_SECTIONS.CELEBRATIONS]: 'Recent Celebrations Gallery',
  [GALLERY_SECTIONS.MENU_CARDS]: 'Official Menu Cards',
  [GALLERY_SECTIONS.MENU_DISHES]: 'Signature Dishes Menu',
};

function broadcastAuthChange(authenticated) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT_NAME, { detail: { authenticated } }));
  }
}

export function useManagedGallery(section, initialPhotos) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [hiddenCount, setHiddenCount] = useState(0);
  const [isOwner, setIsOwner] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [storageConfigured, setStorageConfigured] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [pendingActionAfterAuth, setPendingActionAfterAuth] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadSectionData() {
      try {
        const [galleryRes, authRes] = await Promise.all([
          fetch(`/api/gallery?t=${Date.now()}`, { cache: 'no-store' }),
          fetch(`/api/gallery/auth?t=${Date.now()}`, { cache: 'no-store' }),
        ]);

        if (!active) return;

        if (galleryRes.ok) {
          const data = await galleryRes.json();
          if (!active) return;
          const sectionPhotos = data?.sections?.[section];
          if (Array.isArray(sectionPhotos) && sectionPhotos.length > 0) {
            setPhotos(sectionPhotos);
          } else if (
            Array.isArray(sectionPhotos) &&
            sectionPhotos.length === 0 &&
            data?.storageConfigured
          ) {
            setPhotos([]);
          }
          if (typeof data?.hiddenCounts?.[section] === 'number') {
            setHiddenCount(data.hiddenCounts[section]);
          }
          if (typeof data?.storageConfigured === 'boolean') {
            setStorageConfigured(data.storageConfigured);
          }
          if (typeof data?.authConfigured === 'boolean') {
            setAuthConfigured(data.authConfigured);
          }
        }

        if (authRes.ok) {
          const authData = await authRes.json();
          if (!active) return;
          const authed = Boolean(authData.authenticated);
          setIsOwner(authed);
          if (authed) {
            setEditMode(true);
          }
          if (typeof authData?.storageConfigured === 'boolean') {
            setStorageConfigured(authData.storageConfigured);
          }
          if (typeof authData?.authConfigured === 'boolean') {
            setAuthConfigured(authData.authConfigured);
          }
        }
      } catch {
        // Silently preserve built-in fallback items if offline
      }
    }

    loadSectionData();
    return () => {
      active = false;
    };
  }, [section]);

  useEffect(() => {
    const handleSync = (e) => {
      const nextAuth = Boolean(e?.detail?.authenticated);
      setIsOwner(nextAuth);
      setEditMode(nextAuth);
      setActionError('');
    };
    window.addEventListener(AUTH_EVENT_NAME, handleSync);
    return () => window.removeEventListener(AUTH_EVENT_NAME, handleSync);
  }, []);

  const openAddImages = () => {
    setActionError('');
    if (!isOwner) {
      setPendingActionAfterAuth('upload');
      setAuthModalOpen(true);
      return;
    }
    setUploadModalOpen(true);
  };

  const openEditToggle = () => {
    setActionError('');
    if (!isOwner) {
      setPendingActionAfterAuth('edit');
      setAuthModalOpen(true);
      return;
    }
    setEditMode((prev) => !prev);
  };

  const handleAuthSuccess = () => {
    setIsOwner(true);
    setEditMode(true);
    setAuthModalOpen(false);
    setActionError('');
    broadcastAuthChange(true);
    if (pendingActionAfterAuth === 'upload') {
      setUploadModalOpen(true);
    }
    setPendingActionAfterAuth(null);
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/gallery/auth', { method: 'DELETE' });
    } finally {
      setIsOwner(false);
      setEditMode(false);
      setUploadModalOpen(false);
      setEditingPhoto(null);
      setActionError('');
      broadcastAuthChange(false);
    }
  };

  const mutateGallery = async (payload) => {
    setActionError('');
    const res = await fetch('/api/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      const message = data?.error || 'Could not update items.';
      setActionError(message);
      throw new Error(message);
    }
    if (Array.isArray(data.photos)) {
      setPhotos(data.photos);
    }
    if (typeof data.hiddenCount === 'number') {
      setHiddenCount(data.hiddenCount);
    }
    return data;
  };

  const handleMove = async (id, direction) => {
    setBusyId(String(id));
    try {
      await mutateGallery({ action: 'move', id, direction });
    } catch {
      // Error surfaced via actionError banner
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    setBusyId(String(id));
    try {
      await mutateGallery({ action: 'delete', id });
    } catch {
      // Error surfaced via actionError banner
    } finally {
      setBusyId('');
    }
  };

  return {
    photos,
    setPhotos,
    hiddenCount,
    setHiddenCount,
    isOwner,
    editMode,
    setEditMode,
    authConfigured,
    storageConfigured,
    authModalOpen,
    setAuthModalOpen,
    uploadModalOpen,
    setUploadModalOpen,
    editingPhoto,
    setEditingPhoto,
    busyId,
    actionError,
    openAddImages,
    openEditToggle,
    handleAuthSuccess,
    handleSignOut,
    mutateGallery,
    handleMove,
    handleDelete,
  };
}

export function GalleryOwnerToolbar({
  section,
  gallery,
  label = 'Manage Photos',
  unlockButtonLabel = 'Edit / Add Images',
  addButtonLabel = 'Add New Images',
}) {
  const [busyMessage, setBusyMessage] = useState('');
  const [localError, setLocalError] = useState('');

  const handleRestoreDefaults = async () => {
    setBusyMessage('Restoring built-in items...');
    setLocalError('');
    try {
      await gallery.mutateGallery({ action: 'restoreDefaults' });
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setBusyMessage('');
    }
  };

  const displayedError = localError || gallery.actionError;

  return (
    <div className="owner-toolbar-wrap">
      {!gallery.isOwner ? (
        <div className="owner-locked-row">
          <button
            type="button"
            className="owner-unlock-btn"
            onClick={gallery.openAddImages}
            title="Owner login to add, edit, or remove items in this section"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>{unlockButtonLabel}</span>
          </button>
        </div>
      ) : (
        <div className="owner-active-bar">
          <div className="owner-bar-left">
            <span className="owner-badge">Owner Mode</span>
            <span className="owner-section-name">
              {SECTION_LABELS[section] || 'Gallery'}
            </span>
          </div>

          <div className="owner-bar-actions">
            <button
              type="button"
              className="owner-add-btn"
              onClick={gallery.openAddImages}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              <span>{addButtonLabel}</span>
            </button>

            <button
              type="button"
              className={`owner-secondary-btn ${gallery.editMode ? 'is-on' : ''}`}
              onClick={gallery.openEditToggle}
            >
              {gallery.editMode ? 'Done Editing' : label}
            </button>

            {gallery.hiddenCount > 0 && (
              <button
                type="button"
                className="owner-secondary-btn"
                onClick={handleRestoreDefaults}
                disabled={Boolean(busyMessage)}
              >
                Restore Hidden ({gallery.hiddenCount})
              </button>
            )}

            <button
              type="button"
              className="owner-signout-btn"
              onClick={gallery.handleSignOut}
            >
              Lock
            </button>
          </div>
        </div>
      )}

      {!gallery.storageConfigured && gallery.isOwner && (
        <div className="owner-notice-banner">
          Cloud storage is not connected yet. In Vercel Dashboard → Storage, create a{' '}
          <strong>Public Blob Store</strong> to save changes live across all devices.
        </div>
      )}

      {busyMessage && <div className="owner-notice-banner">{busyMessage}</div>}
      {displayedError && <div className="owner-error-banner">{displayedError}</div>}

      <style jsx>{`
        .owner-toolbar-wrap {
          margin-bottom: 22px;
        }
        .owner-locked-row {
          display: flex;
          justify-content: flex-end;
        }
        .owner-unlock-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(35, 17, 53, 0.72);
          border: 1px solid rgba(212, 175, 55, 0.35);
          color: var(--accent-gold-light);
          padding: 8px 16px;
          border-radius: 999px;
          font-family: var(--font-sans);
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .owner-unlock-btn:hover {
          background: rgba(212, 175, 55, 0.16);
          border-color: var(--accent-gold);
          color: var(--warm-ivory);
        }
        .owner-active-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 18px;
          background: rgba(35, 17, 53, 0.9);
          border: 1px solid rgba(212, 175, 55, 0.45);
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        }
        .owner-bar-left {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .owner-badge {
          background: rgba(212, 175, 55, 0.2);
          color: var(--accent-gold-light);
          border: 1px solid rgba(212, 175, 55, 0.5);
          border-radius: 999px;
          padding: 3px 10px;
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        .owner-section-name {
          color: var(--warm-ivory-dim);
          font-size: 0.85rem;
          font-weight: 500;
        }
        .owner-bar-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
        }
        .owner-add-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dark) 100%);
          color: var(--bg-deep);
          border: 1px solid var(--accent-gold-light);
          padding: 9px 18px;
          border-radius: 8px;
          font-family: var(--font-sans);
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .owner-add-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 16px rgba(212, 175, 55, 0.35);
        }
        .owner-secondary-btn {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(212, 175, 55, 0.3);
          color: var(--warm-ivory);
          padding: 8px 14px;
          border-radius: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .owner-secondary-btn.is-on {
          background: rgba(212, 175, 55, 0.2);
          border-color: var(--accent-gold);
          color: var(--accent-gold-light);
        }
        .owner-signout-btn {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: var(--warm-ivory-dim);
          padding: 8px 12px;
          border-radius: 8px;
          font-size: 0.78rem;
          cursor: pointer;
        }
        .owner-signout-btn:hover {
          border-color: #f87171;
          color: #fca5a5;
        }
        .owner-notice-banner {
          margin-top: 10px;
          padding: 10px 14px;
          border-radius: 8px;
          background: rgba(212, 175, 55, 0.14);
          border: 1px solid rgba(212, 175, 55, 0.4);
          color: var(--accent-gold-light);
          font-size: 0.84rem;
        }
        .owner-error-banner {
          margin-top: 10px;
          padding: 10px 14px;
          border-radius: 8px;
          background: rgba(220, 38, 38, 0.16);
          border: 1px solid rgba(248, 113, 113, 0.45);
          color: #fecaca;
          font-size: 0.84rem;
        }
        @media (max-width: 640px) {
          .owner-locked-row {
            justify-content: center;
          }
          .owner-active-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .owner-bar-actions {
            justify-content: flex-start;
          }
        }
      `}</style>
    </div>
  );
}

export function GalleryCardEditOverlay({
  photo,
  index,
  total,
  gallery,
}) {
  const [confirming, setConfirming] = useState(false);
  const isBusy = gallery.busyId === String(photo.id);

  return (
    <div
      className="card-edit-overlay"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="edit-order-pills">
        <button
          type="button"
          className="edit-pill-btn"
          disabled={index === 0 || isBusy}
          onClick={() => gallery.handleMove(photo.id, 'prev')}
          title="Move earlier"
          aria-label="Move item earlier"
        >
          ←
        </button>
        <button
          type="button"
          className="edit-pill-btn"
          disabled={index === total - 1 || isBusy}
          onClick={() => gallery.handleMove(photo.id, 'next')}
          title="Move later"
          aria-label="Move item later"
        >
          →
        </button>
      </div>

      <div className="edit-action-pills">
        <button
          type="button"
          className="edit-pill-btn"
          disabled={isBusy}
          onClick={() => gallery.setEditingPhoto(photo)}
          title="Edit details"
        >
          ✎ Edit
        </button>

        {!confirming ? (
          <button
            type="button"
            className="edit-pill-btn danger"
            disabled={isBusy}
            onClick={() => setConfirming(true)}
            title="Remove item"
            aria-label="Remove item"
          >
            🗑
          </button>
        ) : (
          <div className="confirm-group">
            <button
              type="button"
              className="edit-pill-btn danger-solid"
              disabled={isBusy}
              onClick={() => {
                setConfirming(false);
                gallery.handleDelete(photo.id);
              }}
            >
              {isBusy ? '...' : 'Confirm'}
            </button>
            <button
              type="button"
              className="edit-pill-btn"
              disabled={isBusy}
              onClick={() => setConfirming(false)}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      <style jsx>{`
        .card-edit-overlay {
          position: absolute;
          top: 10px;
          left: 10px;
          right: 10px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 6px;
          z-index: 6;
          pointer-events: auto;
        }
        .edit-order-pills,
        .edit-action-pills,
        .confirm-group {
          display: flex;
          gap: 5px;
          align-items: center;
        }
        .edit-pill-btn {
          background: rgba(20, 9, 31, 0.88);
          color: var(--warm-ivory);
          border: 1px solid rgba(212, 175, 55, 0.55);
          border-radius: 6px;
          padding: 5px 9px;
          font-size: 0.76rem;
          font-weight: 600;
          cursor: pointer;
          backdrop-filter: blur(6px);
          transition: all 0.2s ease;
        }
        .edit-pill-btn:hover:not(:disabled) {
          background: var(--accent-gold);
          color: var(--bg-deep);
        }
        .edit-pill-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .edit-pill-btn.danger {
          border-color: rgba(248, 113, 113, 0.6);
          color: #fecaca;
        }
        .edit-pill-btn.danger:hover:not(:disabled) {
          background: #dc2626;
          color: white;
          border-color: #ef4444;
        }
        .edit-pill-btn.danger-solid {
          background: #dc2626;
          color: white;
          border-color: #f87171;
        }
      `}</style>
    </div>
  );
}

export function GalleryOwnerModals({ section, gallery }) {
  return (
    <>
      {gallery.authModalOpen && (
        <OwnerAuthModal
          authConfigured={gallery.authConfigured}
          onClose={() => gallery.setAuthModalOpen(false)}
          onSuccess={gallery.handleAuthSuccess}
        />
      )}

      {gallery.uploadModalOpen && (
        <UploadPhotosModal
          section={section}
          storageConfigured={gallery.storageConfigured}
          onClose={() => gallery.setUploadModalOpen(false)}
          onUploaded={(nextPhotos, nextHidden) => {
            if (Array.isArray(nextPhotos)) gallery.setPhotos(nextPhotos);
            if (typeof nextHidden === 'number') gallery.setHiddenCount(nextHidden);
          }}
        />
      )}

      {gallery.editingPhoto && (
        <EditPhotoModal
          section={section}
          photo={gallery.editingPhoto}
          onClose={() => gallery.setEditingPhoto(null)}
          onSave={async (updates) => {
            await gallery.mutateGallery({
              action: 'update',
              id: gallery.editingPhoto.id,
              updates,
            });
            gallery.setEditingPhoto(null);
          }}
        />
      )}
    </>
  );
}

export function OwnerAuthModal({ authConfigured, onClose, onSuccess }) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/gallery/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not verify password.');
        return;
      }
      onSuccess();
    } catch {
      setError('Network error while signing in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="jg-modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Owner Login">
      <div className="jg-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="jg-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <span className="jg-modal-badge">Owner Access</span>
        <h3 className="jg-modal-title">Unlock Website Editing</h3>
        <p className="jg-modal-sub">
          Enter the owner password to add new photos, menu cards, or dishes, edit details, reorder, or remove items.
        </p>

        {!authConfigured && (
          <div className="jg-modal-warn">
            Server password is not configured yet. Add <code>ADMIN_PASSWORD</code> in Vercel Project Settings → Environment Variables, then redeploy.
          </div>
        )}

        {error && <div className="jg-modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="jg-field">
            <label htmlFor="jg-owner-pw">Owner Password</label>
            <div className="pw-row">
              <input
                id="jg-owner-pw"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter owner password"
                autoFocus
                required
              />
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="jg-modal-actions">
            <button type="button" className="jg-btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="jg-btn-gold" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Unlock Editing'}
            </button>
          </div>
        </form>
      </div>

      <ModalStyles />
    </div>
  );
}

function UploadPhotosModal({ section, storageConfigured, onClose, onUploaded }) {
  const isCelebrations = section === GALLERY_SECTIONS.CELEBRATIONS;
  const isMenuCards = section === GALLERY_SECTIONS.MENU_CARDS;
  const supportsMetadata = isCelebrations || isMenuCards;
  const categoryOptions = getCategoriesForSection(section).filter((c) => c.key !== 'all');
  const defaultCategoryKey = categoryOptions[0]?.key || 'weddings';

  const fileInputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [placement, setPlacement] = useState('start');
  const [uploading, setUploading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !uploading) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, uploading]);

  useEffect(() => {
    return () => {
      items.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectFiles = (fileList) => {
    setError('');
    const chosen = Array.from(fileList || []).filter((f) => f.type?.startsWith('image/'));
    if (chosen.length === 0) {
      setError('Please select valid JPG, PNG, or WebP image files.');
      return;
    }

    const mapped = chosen.map((file, idx) => ({
      localId: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      title:
        cleanTitleFromFilename(file.name) ||
        (isMenuCards ? 'Jai Ganesh Menu Card' : 'Jai Ganesh Celebration'),
      categoryKey: defaultCategoryKey,
      tag: isMenuCards ? 'New Menu Card' : 'Latest Celebration',
      description: '',
      gridSpan: 'standard',
      objectPosition: isMenuCards ? 'center center' : 'center 20%',
    }));

    setItems((prev) => [...prev, ...mapped]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updateDraft = (localId, field, value) => {
    setItems((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, [field]: value } : item))
    );
  };

  const removeDraft = (localId) => {
    setItems((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.localId !== localId);
    });
  };

  const handleUploadAll = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      setError('Please select at least one image first.');
      return;
    }

    setUploading(true);
    setError('');

    let latestPhotos = null;
    let latestHidden = null;

    try {
      for (let i = 0; i < items.length; i++) {
        const draft = items[i];
        setStatusText(`Optimizing & uploading photo ${i + 1} of ${items.length}...`);

        const optimizedFile = await optimizeImageForUpload(draft.file);
        const formData = new FormData();
        formData.append('file', optimizedFile);
        formData.append('section', section);
        formData.append('title', draft.title);
        formData.append('objectPosition', draft.objectPosition);
        formData.append('placement', placement);

        if (supportsMetadata) {
          formData.append('categoryKey', draft.categoryKey);
          formData.append('tag', draft.tag);
          formData.append('description', draft.description);
        }
        if (isCelebrations) {
          formData.append('gridSpan', draft.gridSpan);
        }

        const res = await fetch('/api/gallery/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || `Failed to upload "${draft.file.name}".`);
        }
        latestPhotos = data.photos;
        latestHidden = data.hiddenCount;
      }

      if (latestPhotos) {
        onUploaded(latestPhotos, latestHidden);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      setStatusText('');
    }
  };

  return (
    <div
      className="jg-modal-backdrop"
      onClick={() => !uploading && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Add New Images"
    >
      <div className="jg-modal-card jg-modal-wide" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="jg-modal-close"
          onClick={() => !uploading && onClose()}
          aria-label="Close"
        >
          ✕
        </button>

        <span className="jg-modal-badge">
          {SECTION_LABELS[section] || 'Gallery'}
        </span>
        <h3 className="jg-modal-title">
          {isMenuCards ? 'Add New Menu Card Images' : 'Add New Images'}
        </h3>
        <p className="jg-modal-sub">
          {isMenuCards
            ? 'Upload one or multiple printed menu card images from your phone or computer. Full card details and crisp text are preserved.'
            : 'Choose one or multiple photos directly from your phone or computer. Faces and high resolution are preserved automatically.'}
        </p>

        {!storageConfigured && (
          <div className="jg-modal-warn">
            Vercel Blob Storage is not connected yet. Add a <strong>Public Blob Store</strong> in Vercel Dashboard → Storage to enable uploading.
          </div>
        )}

        {error && <div className="jg-modal-error">{error}</div>}

        <form onSubmit={handleUploadAll}>
          <input
            ref={fileInputRef}
            id={`jg-file-picker-${section}`}
            type="file"
            accept="image/*"
            multiple
            className="hidden-file-input"
            onChange={(e) => handleSelectFiles(e.target.files)}
            disabled={uploading}
          />

          <label htmlFor={`jg-file-picker-${section}`} className="dropzone-box">
            <span className="dropzone-plus">+</span>
            <span className="dropzone-main">
              {isMenuCards ? 'Click here to choose menu card images' : 'Click here to choose photos'}
            </span>
            <span className="dropzone-hint">JPG, PNG, WebP supported • Multiple photos allowed</span>
          </label>

          {items.length > 0 && (
            <>
              <div className="placement-row">
                <label htmlFor="jg-placement">Where should new items appear?</label>
                <select
                  id="jg-placement"
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value)}
                  disabled={uploading}
                >
                  <option value="start">At the top (show first)</option>
                  <option value="end">At the end</option>
                </select>
              </div>

              <div className="draft-list">
                {items.map((draft, idx) => (
                  <div key={draft.localId} className="draft-card">
                    <div className="draft-thumb-wrap">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={draft.previewUrl} alt={draft.title || `Selected ${idx + 1}`} />
                      <button
                        type="button"
                        className="draft-remove"
                        onClick={() => removeDraft(draft.localId)}
                        disabled={uploading}
                        aria-label="Remove selected image"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="draft-fields">
                      <div className="jg-field">
                        <label>{isMenuCards ? 'Menu Card Title' : 'Photo Title / Caption'}</label>
                        <input
                          type="text"
                          value={draft.title}
                          onChange={(e) => updateDraft(draft.localId, 'title', e.target.value)}
                          placeholder={isMenuCards ? 'e.g., Special Wedding Dinner (Menu 11)' : 'e.g., Grand Wedding Reception'}
                          disabled={uploading}
                        />
                      </div>

                      <div className="draft-grid-2">
                        {!isMenuCards && (
                          <div className="jg-field">
                            <label>Focus / Framing</label>
                            <select
                              value={draft.objectPosition}
                              onChange={(e) => updateDraft(draft.localId, 'objectPosition', e.target.value)}
                              disabled={uploading}
                            >
                              <option value="center 15%">Top (Best for standing people)</option>
                              <option value="center 20%">Upper-Center (Faces)</option>
                              <option value="center center">Exact Center</option>
                            </select>
                          </div>
                        )}

                        {supportsMetadata && (
                          <div className="jg-field">
                            <label>Category</label>
                            <select
                              value={draft.categoryKey}
                              onChange={(e) => updateDraft(draft.localId, 'categoryKey', e.target.value)}
                              disabled={uploading}
                            >
                              {categoryOptions.map((cat) => (
                                <option key={cat.key} value={cat.key}>
                                  {cat.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {isMenuCards && (
                          <div className="jg-field">
                            <label>Menu ID / Tag</label>
                            <input
                              type="text"
                              value={draft.tag}
                              onChange={(e) => updateDraft(draft.localId, 'tag', e.target.value)}
                              placeholder="e.g., Menu ID: 11"
                              disabled={uploading}
                            />
                          </div>
                        )}
                      </div>

                      {isCelebrations && (
                        <div className="draft-grid-2">
                          <div className="jg-field">
                            <label>Card Size</label>
                            <select
                              value={draft.gridSpan}
                              onChange={(e) => updateDraft(draft.localId, 'gridSpan', e.target.value)}
                              disabled={uploading}
                            >
                              <option value="standard">Standard</option>
                              <option value="tall">Tall (Portrait)</option>
                              <option value="wide">Wide (Landscape)</option>
                              <option value="featured">Featured (Large 2×2)</option>
                            </select>
                          </div>

                          <div className="jg-field">
                            <label>Short Tag</label>
                            <input
                              type="text"
                              value={draft.tag}
                              onChange={(e) => updateDraft(draft.localId, 'tag', e.target.value)}
                              placeholder="e.g., Wedding Stage"
                              disabled={uploading}
                            />
                          </div>
                        </div>
                      )}

                      {supportsMetadata && (
                        <div className="jg-field">
                          <label>Description (optional)</label>
                          <input
                            type="text"
                            value={draft.description}
                            onChange={(e) => updateDraft(draft.localId, 'description', e.target.value)}
                            placeholder="Short description shown on card & full view"
                            disabled={uploading}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {statusText && <div className="upload-status">{statusText}</div>}

          <div className="jg-modal-actions">
            <button
              type="button"
              className="jg-btn-cancel"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="jg-btn-gold"
              disabled={uploading || items.length === 0}
            >
              {uploading
                ? 'Uploading...'
                : `Upload ${items.length || ''} Image${items.length === 1 ? '' : 's'}`}
            </button>
          </div>
        </form>
      </div>

      <ModalStyles />
      <style jsx>{`
        .hidden-file-input {
          display: none;
        }
        .dropzone-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 26px 18px;
          border: 2px dashed rgba(212, 175, 55, 0.5);
          border-radius: 12px;
          background: rgba(212, 175, 55, 0.06);
          cursor: pointer;
          text-align: center;
          margin-bottom: 18px;
          transition: all 0.25s ease;
        }
        .dropzone-box:hover {
          border-color: var(--accent-gold);
          background: rgba(212, 175, 55, 0.12);
        }
        .dropzone-plus {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--accent-gold);
          color: var(--bg-deep);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
        }
        .dropzone-main {
          color: var(--warm-ivory);
          font-weight: 600;
          font-size: 0.98rem;
        }
        .dropzone-hint {
          color: var(--warm-ivory-dim);
          font-size: 0.8rem;
        }
        .placement-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }
        .placement-row label {
          color: var(--warm-ivory-dim);
          font-size: 0.84rem;
          font-weight: 600;
        }
        .placement-row select {
          padding: 8px 12px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.07);
          color: var(--warm-ivory);
          border: 1px solid rgba(212, 175, 55, 0.3);
        }
        .placement-row select option {
          background: #231135;
          color: #fcfbf9;
        }
        .draft-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-height: 46vh;
          overflow-y: auto;
          padding-right: 4px;
          margin-bottom: 16px;
        }
        .draft-card {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 14px;
          padding: 12px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(212, 175, 55, 0.22);
        }
        .draft-thumb-wrap {
          position: relative;
          height: 120px;
          border-radius: 8px;
          overflow: hidden;
          background: #160a21;
        }
        .draft-thumb-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .draft-remove {
          position: absolute;
          top: 6px;
          right: 6px;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: none;
          background: rgba(0, 0, 0, 0.78);
          color: white;
          cursor: pointer;
          font-size: 0.75rem;
        }
        .draft-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .upload-status {
          padding: 10px 14px;
          border-radius: 8px;
          background: rgba(212, 175, 55, 0.15);
          border: 1px solid rgba(212, 175, 55, 0.4);
          color: var(--accent-gold-light);
          font-size: 0.85rem;
          margin-bottom: 14px;
        }
        @media (max-width: 640px) {
          .draft-card {
            grid-template-columns: 1fr;
          }
          .draft-thumb-wrap {
            height: 160px;
          }
          .draft-grid-2 {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

function EditPhotoModal({ section, photo, onClose, onSave }) {
  const isCelebrations = section === GALLERY_SECTIONS.CELEBRATIONS;
  const isMenuCards = section === GALLERY_SECTIONS.MENU_CARDS;
  const supportsMetadata = isCelebrations || isMenuCards;
  const categoryOptions = getCategoriesForSection(section).filter((c) => c.key !== 'all');

  const initialTitle = supportsMetadata
    ? photo.title || ''
    : (photo.altText || '').split('—')[0]?.trim();

  const [title, setTitle] = useState(initialTitle || '');
  const [description, setDescription] = useState(photo.description || '');
  const [categoryKey, setCategoryKey] = useState(
    photo.categoryKey || categoryOptions[0]?.key || 'weddings'
  );
  const [tag, setTag] = useState(photo.tag || '');
  const [gridSpan, setGridSpan] = useState(photo.gridSpan || 'standard');
  const [objectPosition, setObjectPosition] = useState(
    photo.objectPosition || (isMenuCards ? 'center center' : 'center 20%')
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, saving]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updates = { title, objectPosition };
      if (supportsMetadata) {
        updates.description = description;
        updates.categoryKey = categoryKey;
        updates.tag = tag;
      }
      if (isCelebrations) {
        updates.gridSpan = gridSpan;
      }
      await onSave(updates);
    } catch (err) {
      setError(err.message || 'Could not save changes.');
      setSaving(false);
    }
  };

  return (
    <div className="jg-modal-backdrop" onClick={() => !saving && onClose()} role="dialog" aria-modal="true" aria-label="Edit Photo Details">
      <div className="jg-modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="jg-modal-close" onClick={() => !saving && onClose()} aria-label="Close">
          ✕
        </button>

        <span className="jg-modal-badge">Edit Details</span>
        <h3 className="jg-modal-title">
          {isMenuCards ? 'Update Menu Card Details' : 'Update Photo Details'}
        </h3>

        {error && <div className="jg-modal-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="jg-field">
            <label htmlFor="jg-edit-title">
              {isMenuCards ? 'Menu Card Title' : 'Photo Title / Caption'}
            </label>
            <input
              id="jg-edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {!isMenuCards && (
            <div className="jg-field">
              <label htmlFor="jg-edit-pos">Focus / Framing</label>
              <select
                id="jg-edit-pos"
                value={objectPosition}
                onChange={(e) => setObjectPosition(e.target.value)}
              >
                <option value="center 15%">Top (Best for standing people)</option>
                <option value="center 20%">Upper-Center (Faces)</option>
                <option value="center 25%">Balanced Upper</option>
                <option value="center center">Exact Center</option>
              </select>
            </div>
          )}

          {supportsMetadata && (
            <>
              <div className="jg-field">
                <label htmlFor="jg-edit-cat">Category</label>
                <select
                  id="jg-edit-cat"
                  value={categoryKey}
                  onChange={(e) => setCategoryKey(e.target.value)}
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {isCelebrations && (
                <div className="jg-field">
                  <label htmlFor="jg-edit-span">Card Size</label>
                  <select
                    id="jg-edit-span"
                    value={gridSpan}
                    onChange={(e) => setGridSpan(e.target.value)}
                  >
                    <option value="standard">Standard</option>
                    <option value="tall">Tall (Portrait)</option>
                    <option value="wide">Wide (Landscape)</option>
                    <option value="featured">Featured (Large 2×2)</option>
                  </select>
                </div>
              )}

              <div className="jg-field">
                <label htmlFor="jg-edit-tag">
                  {isMenuCards ? 'Menu ID / Badge' : 'Short Tag'}
                </label>
                <input
                  id="jg-edit-tag"
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                />
              </div>

              <div className="jg-field">
                <label htmlFor="jg-edit-desc">Description</label>
                <textarea
                  id="jg-edit-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="jg-modal-actions">
            <button type="button" className="jg-btn-cancel" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="jg-btn-gold" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      <ModalStyles />
    </div>
  );
}

export function ModalStyles() {
  return (
    <style jsx global>{`
      .jg-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(10, 4, 18, 0.86);
        backdrop-filter: blur(8px);
        z-index: 100050;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        overflow-y: auto;
      }
      .jg-modal-card {
        position: relative;
        width: 100%;
        max-width: 460px;
        background: linear-gradient(160deg, #28143e 0%, #170a24 100%);
        border: 1px solid rgba(212, 175, 55, 0.45);
        border-radius: 16px;
        padding: 28px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
        color: var(--warm-ivory);
        margin: auto;
      }
      .jg-modal-wide {
        max-width: 680px;
      }
      .jg-modal-close {
        position: absolute;
        top: 14px;
        right: 14px;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid rgba(212, 175, 55, 0.35);
        background: rgba(255, 255, 255, 0.06);
        color: var(--warm-ivory);
        cursor: pointer;
        font-size: 1rem;
      }
      .jg-modal-close:hover {
        background: var(--accent-gold);
        color: var(--bg-deep);
      }
      .jg-modal-badge {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(212, 175, 55, 0.16);
        border: 1px solid rgba(212, 175, 55, 0.4);
        color: var(--accent-gold-light);
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 10px;
      }
      .jg-modal-title {
        font-family: var(--font-serif);
        font-size: 1.55rem;
        color: var(--warm-ivory);
        margin-bottom: 6px;
      }
      .jg-modal-sub {
        color: var(--warm-ivory-dim);
        font-size: 0.9rem;
        line-height: 1.5;
        margin-bottom: 18px;
      }
      .jg-modal-warn {
        background: rgba(212, 175, 55, 0.14);
        border: 1px solid rgba(212, 175, 55, 0.45);
        color: var(--accent-gold-light);
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 0.82rem;
        margin-bottom: 14px;
      }
      .jg-modal-error {
        background: rgba(220, 38, 38, 0.16);
        border: 1px solid rgba(248, 113, 113, 0.5);
        color: #fecaca;
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 0.84rem;
        margin-bottom: 14px;
      }
      .jg-field {
        margin-bottom: 12px;
        text-align: left;
      }
      .jg-field label {
        display: block;
        font-size: 0.76rem;
        text-transform: uppercase;
        letter-spacing: 0.7px;
        color: var(--warm-ivory-dim);
        margin-bottom: 5px;
        font-weight: 600;
      }
      .jg-field input,
      .jg-field select,
      .jg-field textarea {
        width: 100%;
        padding: 10px 12px;
        border-radius: 8px;
        border: 1px solid rgba(212, 175, 55, 0.28);
        background: rgba(255, 255, 255, 0.06);
        color: var(--warm-ivory);
        font-family: var(--font-sans);
        font-size: 0.9rem;
      }
      .jg-field select option {
        background: #231135;
        color: #fcfbf9;
      }
      .jg-field input:focus,
      .jg-field select:focus,
      .jg-field textarea:focus {
        outline: none;
        border-color: var(--accent-gold);
      }
      .pw-row {
        display: flex;
        gap: 8px;
      }
      .pw-toggle {
        padding: 0 14px;
        border-radius: 8px;
        border: 1px solid rgba(212, 175, 55, 0.3);
        background: rgba(255, 255, 255, 0.06);
        color: var(--accent-gold-light);
        cursor: pointer;
        font-size: 0.82rem;
        font-weight: 600;
        flex-shrink: 0;
      }
      .jg-modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 16px;
      }
      .jg-btn-cancel {
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.25);
        color: var(--warm-ivory-dim);
        padding: 10px 18px;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
      }
      .jg-btn-gold {
        background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dark) 100%);
        color: var(--bg-deep);
        border: 1px solid var(--accent-gold-light);
        padding: 10px 22px;
        border-radius: 8px;
        font-weight: 700;
        cursor: pointer;
      }
      .jg-btn-gold:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    `}</style>
  );
}
