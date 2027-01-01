import fetchProducts from '../scripts.js';
import renderProducts, { renderActiveFilters } from './renderProducts.js';
import { validateMinPrice, validateMaxPrice } from './priceFilter.js';

const minPriceRangeInput = document.querySelector('#min-range');
const maxPriceRangeInput = document.querySelector('#max-range');
const minPriceInput = document.querySelector('#min-price-input');
const maxPriceInput = document.querySelector('#max-price-input');
const inputStyles = document.querySelectorAll('#styles input');
const sizeButtons = document.querySelectorAll('#size button');
const categoryInputs = document.querySelectorAll('#category input');
const categoryNav = document.querySelector('#category-nav');
const navButtons = categoryNav.querySelectorAll('button');
const sortSelect = document.querySelector('#options');

let fetchedData = null;
const activeFilters = [];

const filterState = {
  categories: new Set(),
  sizes: new Set(),
  styles: new Set(),
  minPrice: +minPriceInput.value,
  maxPrice: +maxPriceInput.value,
  sortBy: sortSelect.value,
};

const applyFilters = () => {
  if (!fetchedData) return;

  const filteredProducts = fetchedData.products.filter((product) => {
    const matchesCategory =
      filterState.categories.size === 0 ||
      filterState.categories.has(product.category);

    const matchesSize =
      filterState.sizes.size === 0 ||
      product.inStockSizes.some((size) =>
        filterState.sizes.has(size.toLowerCase()),
      );

    const matchesOccasions =
      filterState.styles.size === 0 ||
      product.dressStyles.some((style) =>
        filterState.styles.has(style.toLowerCase()),
      );

    const matchesPrice =
      product.price >= filterState.minPrice &&
      product.price <= filterState.maxPrice;

    return matchesCategory && matchesSize && matchesPrice && matchesOccasions;
  });

  const sortedProducts = sortProducts(filteredProducts, filterState.sortBy);

  syncNavWithCategoryState();
  renderActiveFilters(activeFilters);
  renderProducts(sortedProducts);
};

const fetchProductsHandler = async () => {
  fetchedData = await fetchProducts();
  applyFilters();
  return fetchedData;
};

const filterProductsByCategory = (input) => {
  if (input.checked) {
    filterState.categories.add(input.value);
    activeFilters.push({ value: input.value, input });
  } else {
    filterState.categories.delete(input.value);
    const filterIndex = activeFilters.findIndex(
      (item) => item.value === input.value,
    );
    if (filterIndex !== -1) activeFilters.splice(filterIndex, 1);
  }
  applyFilters();
};

const filterBySizeHandler = (button) => {
  const normalizedSize = button.innerText.trim().toLowerCase();

  if (filterState.sizes.has(normalizedSize)) {
    filterState.sizes.delete(normalizedSize);
    const filterIndex = activeFilters.findIndex(
      (item) => item.value === normalizedSize,
    );
    if (filterIndex !== -1) activeFilters.splice(filterIndex, 1);
  } else {
    filterState.sizes.add(normalizedSize);
    activeFilters.push({ input: button, value: normalizedSize });
  }

  applyFilters();
};

const updatePriceFilter = () => {
  filterState.minPrice = +minPriceInput.value;
  filterState.maxPrice = +maxPriceInput.value;
  applyFilters();
};

const filterStylesHandler = (input) => {
  if (input.checked) {
    filterState.styles.add(input.value);
    activeFilters.push({ value: input.value, input });
  } else {
    filterState.styles.delete(input.value);
    const filterIndex = activeFilters.findIndex(
      (item) => item.value === input.value,
    );
    if (filterIndex !== -1) activeFilters.splice(filterIndex, 1);
  }

  applyFilters();
};

const setActiveNavButton = (activeBtn) => {
  navButtons.forEach((btn) => {
    btn.classList.remove('text-outline', 'border-b', 'border-outline');
    btn.classList.add('text-paragraph', 'hover:text-outline');
  });

  if (activeBtn) {
    activeBtn.classList.remove('text-paragraph', 'hover:text-outline');
    activeBtn.classList.add('text-outline', 'border-b', 'border-outline');
  }
};

const syncNavWithCategoryState = () => {
  if (filterState.categories.size === 0) {
    setActiveNavButton(categoryNav.querySelector('[data-category="all"]'));
  } else if (filterState.categories.size === 1) {
    const [onlyCategory] = filterState.categories;
    const matchingBtn = [...navButtons].find(
      (btn) =>
        btn.dataset.category.toLowerCase() === onlyCategory.toLowerCase(),
    );
    setActiveNavButton(matchingBtn);
  } else {
    setActiveNavButton(null);
  }
};

const sortProducts = (products, sortBy) => {
  const sorted = [...products];

  switch (sortBy) {
    case 'best-selling':
      return sorted.sort((a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0));

    case 'highest-rated':
      return sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

    case 'biggest-discount':
      return sorted.sort((a, b) => {
        const discountA = a.originalPrice
          ? (a.originalPrice - a.price) / a.originalPrice
          : (a.discount ?? 0);
        const discountB = b.originalPrice
          ? (b.originalPrice - b.price) / b.originalPrice
          : (b.discount ?? 0);
        return discountB - discountA;
      });

    case 'newest-arrival':
      return sorted.sort(
        (a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0),
      );

    default:
      return sorted;
  }
};

categoryInputs.forEach((input) => {
  input.addEventListener('click', () => {
    filterProductsByCategory(input);
  });
});

minPriceRangeInput.addEventListener('input', (e) => {
  validateMinPrice(e.target, maxPriceRangeInput);
  minPriceInput.value = e.target.value;
  updatePriceFilter();
});

maxPriceRangeInput.addEventListener('input', (e) => {
  validateMaxPrice(e.target, minPriceRangeInput);
  maxPriceInput.value = e.target.value;
  updatePriceFilter();
});

minPriceInput.addEventListener('input', (e) => {
  validateMinPrice(e.target, maxPriceInput);
  minPriceRangeInput.value = e.target.value;
  updatePriceFilter();
});

maxPriceInput.addEventListener('input', (e) => {
  validateMaxPrice(e.target, minPriceInput);
  maxPriceRangeInput.value = e.target.value;
  updatePriceFilter();
});

sizeButtons.forEach((button) => {
  button.addEventListener('click', (e) => {
    button.classList.toggle('bg-primary');
    button.classList.toggle('text-surface-container-low');
    filterBySizeHandler(button);
  });
});

inputStyles.forEach((input) => {
  input.addEventListener('click', (e) => {
    filterStylesHandler(input);
  });
});

sortSelect.addEventListener('change', (e) => {
  filterState.sortBy = e.target.value;
  applyFilters();
});

categoryNav.addEventListener('click', (e) => {
  const clickedButton = e.target.closest('button');
  if (!clickedButton) return;

  const targetCategory = clickedButton.dataset.category.toLowerCase();

  const targetInput = [...categoryInputs].find(
    (input) => input.value.toLowerCase() === targetCategory,
  );

  categoryInputs.forEach((input) => {
    if (input.checked && input !== targetInput) {
      input.click();
    }
  });

  if (targetInput && !targetInput.checked) {
    targetInput.click();
  }
});

export default fetchProductsHandler();
