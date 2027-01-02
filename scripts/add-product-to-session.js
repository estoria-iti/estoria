import getData from './scripts.js';

export default async function (productId) {
  const data = await getData();
  const products = data.products;

  const product = products.find((product) => product.id === productId);

  if (!product) return;

  sessionStorage.setItem('product', JSON.stringify(product));

  window.location.href = '/pages/product-details.html';
}
