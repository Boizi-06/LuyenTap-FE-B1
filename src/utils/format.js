import { categoryNames as defaultCategoryNames } from '../data/sample.js';

export function formatPrice(price) {
  if (price === undefined || price === null || isNaN(price)) return '0 ₫';
  return `${new Intl.NumberFormat('vi-VN').format(price)} ₫`;
}

export function getCategoryName(category, categoryMap = {}) {
  return categoryMap[category] || defaultCategoryNames[category] || category || '';
}
