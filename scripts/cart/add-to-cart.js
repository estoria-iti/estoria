import getCart from './get-cart.js';

export default function (pageProducts, productId) {
  const product = pageProducts.find((product) => product.id === productId);
  if (!product) throw new Error('Product not found');

  const { cart, user } = getCart();

  const cartItem = { ...product };

  const productIndex = cart.cartItems.findIndex(
    (cartI) => cartI.id === cartItem.id,
  );
  if (productIndex !== -1) {
    cart.cartItems[productIndex].quantity += 1;
  } else {
    cartItem.quantity = 1;
    cart.cartItems.push(cartItem);
  }

  const cartTotalPrice = cart.cartItems.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  cart.totalPrice = cartTotalPrice;

  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.setItem('guest-cart', JSON.stringify(cart));
  }
}
