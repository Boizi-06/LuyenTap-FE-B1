import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export default function ProductFormPage({ mode = 'create' }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();

  const isEdit = mode === 'edit' || Boolean(id);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });

  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // Tải danh sách danh mục từ API
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Lỗi khi tải categories:', err);
      }
    }
    loadCategories();
  }, []);

  // Nếu là sửa, tải thông tin sản phẩm
  useEffect(() => {
    if (!isEdit || !id) return;

    async function loadProduct() {
      setLoadingInitial(true);
      setNotFound(false);
      try {
        const res = await api.get(`/products/${id}`);
        const p = res.data;
        setForm({
          name: p.name || '',
          sku: p.sku || '',
          category: p.category || '',
          price: p.price !== undefined ? String(p.price) : '',
          stock: p.stock !== undefined ? String(p.stock) : '',
          status: p.status || 'active',
        });
      } catch (err) {
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setErrors({ global: err.response?.data?.message || err.message });
        }
      } finally {
        setLoadingInitial(false);
      }
    }

    loadProduct();
  }, [isEdit, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Xoá lỗi của trường đang nhập
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const errs = {};
    const trimmedName = form.name.trim();

    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      errs.name = 'Tên sản phẩm bắt buộc, từ 3 đến 100 ký tự';
    }

    if (!form.sku || !SKU_REGEX.test(form.sku)) {
      errs.sku = 'SKU có dạng ABC-1234 (3 chữ in hoa, gạch ngang, 4 chữ số)';
    }

    if (!form.category) {
      errs.category = 'Vui lòng chọn danh mục';
    }

    const priceNum = Number(form.price);
    if (form.price === '' || form.price === null || isNaN(priceNum) || priceNum <= 0) {
      errs.price = 'Giá phải lớn hơn 0';
    }

    const stockNum = Number(form.stock);
    if (
      form.stock === '' ||
      form.stock === null ||
      isNaN(stockNum) ||
      !Number.isInteger(stockNum) ||
      stockNum < 0
    ) {
      errs.stock = 'Tồn kho là số nguyên không âm';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return; // Không gọi API nếu dữ liệu không hợp lệ
    }

    setSubmitting(true);
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
        navigate('/products');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
        navigate('/products');
      }
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409) {
        // SKU trùng
        setErrors((prev) => ({
          ...prev,
          sku: data?.message || 'SKU đã tồn tại',
        }));
      } else if (status === 400 && data?.field) {
        setErrors((prev) => ({
          ...prev,
          [data.field]: data.message,
        }));
      } else if (status === 404) {
        setNotFound(true);
      } else {
        setErrors((prev) => ({
          ...prev,
          global: data?.message || err.message || 'Có lỗi xảy ra',
        }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return (
      <main className="main-container">
        <div data-testid="loading" className="state-box loading-box">
          <div className="spinner"></div>
          <span>Đang tải thông tin sản phẩm...</span>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="main-container">
        <div className="state-box error-box not-found-box">
          <h2>Không tìm thấy sản phẩm</h2>
          <p>Sản phẩm này không tồn tại hoặc đã bị xoá.</p>
          <Link to="/products" className="btn btn-primary">
            Quay lại danh sách
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="main-container">
      <div className="form-wrapper">
        <div className="form-header">
          <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}</h1>
        </div>

        {errors.global && (
          <div className="alert-error" role="alert">
            {errors.global}
          </div>
        )}

        <form data-testid="product-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="name">
              Tên sản phẩm <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ví dụ: Bàn phím cơ K87"
              className={errors.name ? 'input-error' : ''}
            />
            {errors.name && (
              <span data-testid="field-error-name" className="field-error">
                {errors.name}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="sku">
              Mã SKU <span className="required">*</span>
            </label>
            <input
              type="text"
              id="sku"
              name="sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="Dạng ABC-1234 (ví dụ: KEY-0001)"
              className={errors.sku ? 'input-error' : ''}
            />
            {errors.sku && (
              <span data-testid="field-error-sku" className="field-error">
                {errors.sku}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="category">
              Danh mục <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.category && (
              <span data-testid="field-error-category" className="field-error">
                {errors.category}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="price">
              Giá (VNĐ) <span className="required">*</span>
            </label>
            <input
              type="number"
              id="price"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="Ví dụ: 1290000"
              className={errors.price ? 'input-error' : ''}
            />
            {errors.price && (
              <span data-testid="field-error-price" className="field-error">
                {errors.price}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="stock">
              Tồn kho <span className="required">*</span>
            </label>
            <input
              type="number"
              id="stock"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              placeholder="Ví dụ: 10"
              className={errors.stock ? 'input-error' : ''}
            />
            {errors.stock && (
              <span data-testid="field-error-stock" className="field-error">
                {errors.stock}
              </span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status">Trạng thái</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
            {errors.status && (
              <span data-testid="field-error-status" className="field-error">
                {errors.status}
              </span>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/products')}
            >
              Huỷ
            </button>
            <button
              type="submit"
              data-testid="submit-button"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
