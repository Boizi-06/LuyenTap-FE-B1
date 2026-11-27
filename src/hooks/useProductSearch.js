import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const refetch = useCallback(() => {
    setRefreshCount((c) => c + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') {
          // Request đã bị hủy do tham số thay đổi (Mục 4.3.4), bỏ qua
          return;
        }
        const message = err.response?.data?.message || err.message || 'Lỗi tải danh sách sản phẩm';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      // Huỷ request cũ khi tham số thay đổi bằng AbortController
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, refreshCount]);

  return { data, total, loading, error, refetch, setData, setTotal };
}
