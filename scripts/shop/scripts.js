import fetchProducts from '../scripts.js';
import renderProducts from './renderProducts.js';
import { validateMinPrice, validateMaxPrice } from './priceFilter.js';

const minPriceRangeInput = document.querySelector('#min-range');
const maxPriceRangeInput = document.querySelector('#max-range');
const minPriceInput = document.querySelector('#min-price-input');
const maxPriceInput = document.querySelector('#max-price-input');
const inputStyles = document.querySelectorAll('#styles');
const sizeButtons = document.querySelectorAll('#size button');
const categoryInputs = document.querySelectorAll('#category input');

let fetchedData = null;

const filterState = {
  categories: new Set(),
  sizes: new Set(),
  styles: new Set(),
  minPrice: +minPriceInput.value,
  maxPrice: +maxPriceInput.value,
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

  renderProducts(filteredProducts);
};

const fetchProductsHandler = async () => {
  fetchedData = await fetchProducts();
  console.log(fetchedData.products);
  applyFilters();
};

const filterProductsByCategory = (input) => {
  if (input.checked) {
    filterState.categories.add(input.value);
  } else {
    filterState.categories.delete(input.value);
  }
  applyFilters();
};

const filterBySizeHandler = (size) => {
  const normalizedSize = size.trim().toLowerCase();

  if (filterState.sizes.has(normalizedSize)) {
    filterState.sizes.delete(normalizedSize);
  } else {
    filterState.sizes.add(normalizedSize);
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
  } else {
    filterState.styles.delete(input.value);
  }

  applyFilters();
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
    filterBySizeHandler(button.innerText);
  });
});

inputStyles.forEach((input) => {
  input.addEventListener('click', (e) => {
    filterStylesHandler(e.target);
  });
});

fetchProductsHandler();
