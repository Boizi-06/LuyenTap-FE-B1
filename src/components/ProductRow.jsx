import React from 'react';
import { formatPrice, getCategoryName } from '../utils/format.js';

export default function ProductRow({ product, onEdit, onDelete, categoryMap }) {
  if (!product) return null;
  const { id, name, sku, category, price, stock, status } = product;

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="col-name">{name}</td>
      <td data-label="SKU" className="col-sku">{sku}</td>
      <td data-label="Danh mục" className="col-category">
        {getCategoryName(category, categoryMap)}
      </td>
      <td data-label="Giá" className="col-price">{formatPrice(price)}</td>
      <td data-label="Tồn kho" className="col-stock">
        {stock === 0 ? (
          <span className="stock-out">Hết hàng</span>
        ) : (
          stock
        )}
      </td>
      <td data-label="Trạng thái" className="col-status">
        <span
          data-testid="product-status"
          className={`status-badge ${status === 'active' ? 'status-active' : 'status-inactive'}`}
        >
          {status === 'active' ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác" className="col-actions">
        <button
          type="button"
          data-testid="edit-button"
          className="btn btn-edit"
          onClick={() => onEdit && onEdit(id)}
        >
          Sửa
        </button>
        <button
          type="button"
          data-testid="delete-button"
          className="btn btn-delete"
          onClick={() => onDelete && onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
