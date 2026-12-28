import fetchProducts from '../scripts.js';
import renderProducts from './renderProducts.js';

let fetchedData;

const fetchProductsHandler = async () => {
  fetchedData = await fetchProducts();
  renderProducts(fetchedData.products);
};

fetchProductsHandler();
