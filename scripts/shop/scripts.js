import fetchProducts from '../scripts.js';
import renderProducts from './renderProducts.js';

const categoryInputs = document.querySelectorAll('#category input');
let filterProductsArr = [];

let fetchedData;

const fetchProductsHandler = async () => {
  fetchedData = await fetchProducts();
  console.log(fetchedData.products);
  renderProducts(fetchedData.products);
};

fetchProductsHandler();

const filterProductsByCategory = (input) => {
  if (!fetchedData) return;
  if (input.checked) {
    const filteredProducts = fetchedData.products.filter(
      (product) => product.category === input.value,
    );
    filterProductsArr.push(...filteredProducts);
    console.log(filterProductsArr);
    return renderProducts(filterProductsArr);
  }
  filterProductsArr = filterProductsArr.filter(
    (product) => product.category !== input.value,
  );

  return renderProducts(
    filterProductsArr.length > 0 ? filterProductsArr : fetchedData.products,
  );
};

categoryInputs.forEach((input) => {
  input.addEventListener('click', filterProductsByCategory.bind(null, input));
});
