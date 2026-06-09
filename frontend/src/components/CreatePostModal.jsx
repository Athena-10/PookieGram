import React, { useState, useEffect } from 'react';
import { postApi } from '../services/api';

function CreatePostModal({ onClose, onSuccess, editPost = null }) {
  const isEditing = Boolean(editPost);

  const [imageUrl, setImageUrl] = useState('');
  const [caption,  setCaption]  = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [preview,  setPreview]  = useState(null);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  // Pre-fill for edit mode
  useEffect(() => {
    if (editPost) {
      setImageUrl(editPost.imageUrl || '');
      setCaption(editPost.caption  || '');
      setTagsInput((editPost.tags || []).join(', '));
      setPreview(editPost.imageUrl || null);
    }
  }, [editPost]);

  // Update preview when URL changes
  useEffect(() => {
    const val = imageUrl.trim();
    if (!val) { setPreview(null); return; }
    // simple URL validation
    if (val.startsWith('http://') || val.startsWith('https://')) {
      setPreview(val);
    }
  }, [imageUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!imageUrl.trim() && !caption.trim()) {
      setError('Please add an image URL or a caption!');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map(t => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const payload = { imageUrl: imageUrl.trim(), caption: caption.trim(), tags };

    setLoading(true);
    try {
      let result;
      if (isEditing) {
        result = await postApi.update(editPost.id, payload);
      } else {
        result = await postApi.create(payload);
      }
      onSuccess?.(result.data, isEditing);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong 🥺');
    } finally {
      setLoading(false);
    }
  };

  // Trap focus inside modal
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal" style={{ maxWidth: '540px', width: '100%' }}>

        {/* ── Modal Header ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px 0',
        }}>
          <div>
            <h2 style={{
              fontFamily: 'Fredoka One, cursive',
              fontSize: '22px',
              background: 'linear-gradient(135deg,#FF6B9D,#C084FC)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {isEditing ? '✏️ Edit your post' : '✨ Create a post'}
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-soft)', marginTop: '2px' }}>
              {isEditing ? 'Update your pookie moment' : 'Share your pookie moment with the world'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="btn-icon"
            style={{ fontSize: '22px', flexShrink: 0 }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <hr className="divider" style={{ margin: '16px 0 0' }} />

        {/* ── Form ── */}
        <form onSubmit={handleSubmit} style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>

          {/* Image URL */}
          <div className="input-wrap">
            <label>🖼 Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="https://example.com/my-cute-photo.jpg"
              className="input"
            />
          </div>

          {/* Preview */}
          {preview && (
            <div style={{
              width: '100%',
              aspectRatio: '16/9',
              borderRadius: 'var(--r-lg)',
              overflow: 'hidden',
              background: 'var(--pink-blush)',
              border: 'var(--border)',
            }}>
              <img
                src={preview}
                alt="preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={() => setPreview(null)}
              />
            </div>
          )}

          {/* Caption */}
          <div className="input-wrap">
            <label>📝 Caption</label>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="Write your pookie caption… use #hashtags to categorise 🌸"
              className="textarea"
              maxLength={2200}
              rows={3}
            />
            <div style={{ fontSize: '11px', color: 'var(--text-light)', textAlign: 'right' }}>
              {caption.length} / 2200
            </div>
          </div>

          {/* Tags */}
          <div className="input-wrap">
            <label>🏷 Tags <span style={{ fontWeight: 400, color: 'var(--text-soft)' }}>(comma separated)</span></label>
            <input
              type="text"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
              placeholder="cute, aesthetic, pookie, fashion"
              className="input"
            />
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-error">
              <span>😿</span> {error}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || (!imageUrl.trim() && !caption.trim())}
            >
              {loading
                ? <><div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Saving…</>
                : isEditing ? '💾 Save Changes' : '🌸 Share Post'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreatePostModal;
