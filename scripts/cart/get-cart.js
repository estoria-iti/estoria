export default function () {
  const user = JSON.parse(localStorage.getItem('user'));

  let cart;
  if (user) {
    cart = user.cart;
  } else {
    cart = JSON.parse(localStorage.getItem('guest-cart')) || {
      cartItems: [],
      totalPrice: 0,
    };
  }

  return { cart, user };
}
