import React from 'react';

export default function ConfirmDialog({ isOpen, title = 'Xác nhận xoá', message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div data-testid="confirm-dialog" className="confirm-dialog modal-content">
        <h3 className="modal-title">{title}</h3>
        <p className="modal-message">
          {message || 'Bạn có chắc chắn muốn xoá sản phẩm này không?'}
        </p>
        <div className="modal-actions">
          <button
            type="button"
            data-testid="confirm-no"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="btn btn-danger"
            onClick={onConfirm}
          >
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  );
}
