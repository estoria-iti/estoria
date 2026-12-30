import fetchProducts from '../scripts.js';
import renderProducts from './renderProducts.js';
import { validateMinPrice, validateMaxPrice } from './priceFilter.js';

const minPriceRangeInput = document.querySelector('#min-range');
const maxPriceRangeInput = document.querySelector('#max-range');
const minPriceInput = document.querySelector('#min-price-input');
const maxPriceInput = document.querySelector('#max-price-input');

const categoryInputs = document.querySelectorAll('#category input');
let filterProductsArr = [];

let fetchedData;

const fetchProductsHandler = async () => {
  fetchedData = await fetchProducts();
  console.log(fetchedData.products);
  renderProducts(
    fetchedData.products,
    +minPriceInput.value,
    +maxPriceInput.value,
  );
};

const filterProductsByCategory = (input) => {
  if (!fetchedData) return;
  if (input.checked) {
    const filteredProducts = fetchedData.products.filter(
      (product) => product.category === input.value,
    );
    filterProductsArr.push(...filteredProducts);
    console.log(filterProductsArr);
    return renderProducts(
      filterProductsArr,
      +minPriceInput.value,
      +maxPriceInput.value,
    );
  }
  filterProductsArr = filterProductsArr.filter(
    (product) => product.category !== input.value,
  );

  return renderProducts(
    filterProductsArr.length > 0 ? filterProductsArr : fetchedData.products,
    +minPriceInput.value,
    +maxPriceInput.value,
  );
};

categoryInputs.forEach((input) => {
  input.addEventListener('click', filterProductsByCategory.bind(null, input));
});

minPriceRangeInput.addEventListener('input', (e) => {
  validateMinPrice(e.target, maxPriceRangeInput);
  minPriceInput.value = e.target.value;
  renderProducts(
    filterProductsArr.length > 0 ? filterProductsArr : fetchedData.products,
    +minPriceInput.value,
    +maxPriceInput.value,
  );
});

maxPriceRangeInput.addEventListener('input', (e) => {
  validateMaxPrice(e.target, minPriceRangeInput);
  maxPriceInput.value = e.target.value;
  renderProducts(
    filterProductsArr.length > 0 ? filterProductsArr : fetchedData.products,
    +minPriceInput.value,
    +maxPriceInput.value,
  );
});

minPriceInput.addEventListener('input', (e) => {
  validateMinPrice(e.target, maxPriceInput);
  minPriceRangeInput.value = e.target.value;
  renderProducts(
    filterProductsArr.length > 0 ? filterProductsArr : fetchedData.products,
    +minPriceInput.value,
    +maxPriceInput.value,
  );
});

maxPriceInput.addEventListener('input', (e) => {
  validateMaxPrice(e.target, minPriceInput);
  maxPriceRangeInput.value = e.target.value;
  renderProducts(
    filterProductsArr.length > 0 ? filterProductsArr : fetchedData.products,
    +minPriceInput.value,
    +maxPriceInput.value,
  );
});

fetchProductsHandler();
