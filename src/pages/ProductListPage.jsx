import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import useProductSearch from '../hooks/useProductSearch.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  // Đọc query parameters từ URL
  const qParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || '';
  const statusParam = searchParams.get('status') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const currentPage = isNaN(pageParam) || pageParam < 1 ? 1 : pageParam;

  // Local state cho ô tìm kiếm để debounce 400ms
  const [searchInput, setSearchInput] = useState(qParam);

  // Danh sách danh mục từ API
  const [categories, setCategories] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});

  // State cho hộp thoại xác nhận xoá
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Đồng bộ searchInput khi query param trên URL thay đổi (Back / Forward trình duyệt)
  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  // Tải danh mục từ GET /api/categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await api.get('/categories');
        if (Array.isArray(res.data)) {
          setCategories(res.data);
          const map = {};
          res.data.forEach((c) => {
            map[c.id] = c.name;
          });
          setCategoryMap(map);
        }
      } catch (err) {
        console.error('Không thể tải danh mục:', err);
      }
    }
    fetchCategories();
  }, []);

  // Debounce tìm kiếm 400ms
  useEffect(() => {
    if (searchInput === qParam) return;

    const timer = setTimeout(() => {
      const nextParams = new URLSearchParams(searchParams);
      const trimmed = searchInput.trim();
      if (trimmed) {
        nextParams.set('q', trimmed);
      } else {
        nextParams.delete('q');
      }
      nextParams.set('page', '1'); // Đổi từ khoá thì về trang 1
      setSearchParams(nextParams);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, qParam, searchParams, setSearchParams]);

  // Hook tìm kiếm và tải sản phẩm
  const { data, total, loading, error, refetch } = useProductSearch({
    q: qParam.trim(),
    category: categoryParam,
    status: statusParam,
    page: currentPage,
    limit: 10,
  });

  // Tính tổng số trang (10 sản phẩm mỗi trang)
  const totalPages = Math.max(1, Math.ceil(total / 10));

  // Chuyển trang nếu số trang trên URL vượt quá tổng trang khi đã tải xong
  useEffect(() => {
    if (!loading && total > 0 && currentPage > totalPages) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(totalPages));
      setSearchParams(nextParams, { replace: true });
    }
  }, [loading, total, currentPage, totalPages, searchParams, setSearchParams]);

  // Xử lý đổi bộ lọc danh mục
  const handleCategoryChange = (e) => {
    const val = e.target.value;
    const nextParams = new URLSearchParams(searchParams);
    if (val) {
      nextParams.set('category', val);
    } else {
      nextParams.delete('category');
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  // Xử lý đổi bộ lọc trạng thái
  const handleStatusChange = (e) => {
    const val = e.target.value;
    const nextParams = new URLSearchParams(searchParams);
    if (val) {
      nextParams.set('status', val);
    } else {
      nextParams.delete('status');
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  };

  // Xử lý chuyển trang
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(newPage));
    setSearchParams(nextParams);
  };

  // Mở trang sửa
  const handleEdit = (id) => {
    navigate(`/products/${id}/edit`);
  };

  // Mở modal xác nhận xoá
  const handleOpenDelete = (product) => {
    setDeleteTarget(product);
  };

  // Huỷ xoá
  const handleCancelDelete = () => {
    setDeleteTarget(null);
  };

  // Đồng ý xoá
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xoá sản phẩm');
    }
  };

  return (
    <main className="main-container">
      <div className="title-bar">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn btn-primary"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          data-testid="search-input"
          className="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          className="filter-select"
          value={categoryParam}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          className="filter-select"
          value={statusParam}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && (
        <div data-testid="loading" className="state-box loading-box">
          <div className="spinner"></div>
          <span>Đang tải...</span>
        </div>
      )}

      {!loading && error && (
        <div data-testid="error-message" className="state-box error-box">
          <p>{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn btn-secondary"
            onClick={refetch}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div data-testid="empty-state" className="state-box empty-box">
          <p>Không có sản phẩm nào</p>
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <>
          <div className="table-responsive">
            <ProductTable
              products={data}
              onEdit={handleEdit}
              onDelete={handleOpenDelete}
              categoryMap={categoryMap}
            />
          </div>

          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="btn btn-page"
              disabled={currentPage <= 1}
              onClick={() => handlePageChange(currentPage - 1)}
            >
              Trang trước
            </button>
            <span data-testid="page-current" className="page-current">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              className="btn btn-page"
              disabled={currentPage >= totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              Trang sau
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Xác nhận xoá sản phẩm"
        message={
          deleteTarget
            ? `Bạn có chắc chắn muốn xoá sản phẩm "${deleteTarget.name}" (${deleteTarget.sku}) không?`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </main>
  );
}
