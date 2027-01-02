import getCart from './get-cart.js';
const cartLength = document.querySelector('#cart-length');
const cartList = document.querySelector('#cart-list');
const cartDetails = document.querySelector('#cart-details');

const updateCart = (cart, user) => {
  const cartTotalPrice = cart.cartItems.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  cart.totalPrice = cartTotalPrice;

  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.setItem('guest-cart', JSON.stringify(cart));
  }

  renderCart();
};

const getProductIndex = (productId) => {
  const { cart, user } = getCart();
  const cartItems = cart.cartItems;
  const productIndex = cartItems.findIndex(
    (product) => product.id === productId,
  );

  return { user, productIndex, cartItems, cart };
};

const manipulateQuantity = (productId, isAdd) => {
  const { user, productIndex, cartItems, cart } = getProductIndex(productId);

  if (productIndex === -1) return;

  if (isAdd) {
    cartItems[productIndex].quantity += 1;
  } else {
    if (cartItems[productIndex].quantity !== 1) {
      cartItems[productIndex].quantity -= 1;
    } else {
      cartItems.splice(productIndex, 1);
    }
  }

  updateCart(cart, user);
};

const removeItemFromCart = (productId) => {
  const { user, productIndex, cartItems, cart } = getProductIndex(productId);

  if (productIndex === -1) return;

  cartItems.splice(productIndex, 1);

  updateCart(cart, user);
};

const renderCart = () => {
  const { cart, user } = getCart();

  const cartItems = cart.cartItems;

  if (cartItems.length === 0) {
    cartList.parentElement.parentElement.classList.remove('cart-container');
    cartList.parentElement.parentElement.innerHTML = `
      <h2 class="text-center text-8xl font-bold">No items in cart</h2>
    `;

    return;
  }

  const promoDiscounts = JSON.parse(localStorage.getItem('promo-code')) || {
    value: 0,
  };

  const cartTotalPrice = (
    cart.totalPrice -
    cart.totalPrice * (promoDiscounts.value / 100)
  ).toFixed(2);

  const proceedToCheckoutPath = user
    ? '/pages/checkout.html'
    : '/pages/sign-in.html';

  cartDetails.innerHTML = '';
  cartDetails.innerHTML = `
    <h2 class="text-3xl font-medium text-outline mb-4">ORDER SUMMARY</h2>
    <hr class="border-outline mb-4" />
    <section>
      <ul>
        <li class="flex items-center justify-between mb-2">
          <p class="text-sm text-paragraph">Subtotal</p>
          <data value="$495.00" class="text-sm text-outline"
            >$${cart.totalPrice}</data
          >
        </li>

        <li class="flex items-center justify-between mb-2">
          <p class="text-sm text-primary">
            Promo Discount (SCENT15 -15%)
          </p>
          <data value="-$74.25" class="text-sm text-primary"
            >-$${(cart.totalPrice * (promoDiscounts.value / 100)).toFixed(2)}</data
          >
        </li>

        <li class="flex items-center justify-between mb-4">
          <p class="text-sm text-paragraph">Shipping</p>
          <data value="free" class="text-xs font-medium text-primary"
            >FREE</data
          >
        </li>

        <li
          class="py-6 border-y border-outline flex justify-between items-center"
        >
          <p class="text-xs font-medium text-outline">ESTIMATED TOTAL</p>
          <data
            value="$${cartTotalPrice}"
            class="font-serif text-3xl text-outline font-medium"
            >$${cartTotalPrice}</data
          >
        </li>
      </ul>
    </section>

    <section class="py-6 border-b border-outline">
      <p class="text-xs font-medium text-outline mb-4">PROMO CODE</p>
      <div class="flex items-center gap-2 mb-4">
        <input
          type="text"
          name="promo"
          id="promo-input"
          class="outline-0 text-xs text-paragraph p-1.5 border-b border-outline w-full"
          placeholder="Enter code (e.g. SAVE25)"
        />
        <button
          class="border py-1.5 px-4 text-xs font-medium text-outline cursor-pointer hover:bg-outline hover:text-surface transition-all"
          id="apply-promo"
        >
          APPLY
        </button>
      </div>

      ${
        promoDiscounts.value !== 0 &&
        `<p
        class="text-xs font-medium text-surface bg-primary py-1 px-2 cursor-pointer flex gap-3 mb-4 hover:bg-botanical-olive-hover transition-all w-fit"
      >
        ${promoDiscounts.code}
      </p>`
      }
      <p class="text-xs text-paragraph">
        Spend $20 more on full-size flacons to unlock code FREESHIP or
        SAVE25.
      </p>
    </section>

    <section class="py-6">
      <a
        class="py-4 px-6 max-lg:px-4 max-md:px-6 max-lg:text-xs max-md:text-sm bg-primary text-surface flex gap-2 w-full justify-center hover:bg-botanical-olive-hover transition-all cursor-pointer"
        href="${proceedToCheckoutPath}"
      >
        <span>PROCEED TO CHECKOUT</span>
        <span class="max-lg:hidden max-md:block">→</span>
      </a>
    </section>

    <section>
      <ul class="flex gap-2 justify-center">
        <li class="py-1 px-2 border border-outline">
          <p class="text-xs font-medium text-outline">VISA</p>
        </li>
        <li class="py-1 px-2 border border-outline">
          <p class="text-xs font-medium text-outline">MASTERCARD</p>
        </li>
      </ul>
    </section>
  `;

  cartList.innerHTML = '';
  cartList.innerHTML = `
    ${cartItems
      .map(
        (item) => `
        <li class="border-b border-outline p-6">
              <article
                class="flex items-center justify-between max-md:flex-wrap gap-y-4"
              >
                <div class="flex items-center gap-4">
                  <figure>
                    <img
                      src="../${item.thumbnail}"
                      alt="${item.images[0].alt}"
                      class="h-25 block border border-outline"
                    />
                  </figure>
                  <div>
                    <h3 class="text-xs font-medium text-outline mb-2">
                      ${item.name}
                    </h3>
                    <p class="text-xs text-paragraph mb-2">
                      ${item.inStockSizes[0]} • ${item.olfactoryFamily}
                    </p>
                    ${item.totalStock > 5 ? `<p class="text-xs text-paragraph">${item.totalStock} in stock</p>` : `<p class="text-xs text-secondary">Only ${item.totalStock} left</p>`}
                  </div>
                </div>

                <div class="flex items-center gap-4">
                  <div class="flex gap-2 items-center border w-fit">
                    <button
                      class="w-10 h-10 flex items-center justify-center text-xs font-medium text-outline hover:bg-surface-container cursor-pointer"
                      data-manipulate-quantity="reduce"
                      data-product-id="${item.id}"
                    >
                      -
                    </button>
                    <p class="text-sm font-semibold text-outline">${item.quantity}</p>
                    <button
                      class="w-10 h-10 flex items-center justify-center text-xs font-medium text-outline hover:bg-surface-container cursor-pointer"
                      data-manipulate-quantity="add"
                      data-product-id="${item.id}"
                    >
                      +
                    </button>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-outline">$${item.quantity * item.price}</p>
                    <button
                      class="text-xs text-paragraph underline cursor-pointer hover:text-outline transition-all"
                      data-product-id-remove="${item.id}"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            </li>
      `,
      )
      .join('')}
  `;

  cartLength.innerHTML = `${cartItems.length} items`.toUpperCase();

  const applyButton = cartDetails.querySelector('#apply-promo');
  const promoInput = cartDetails.querySelector('#promo-input');

  applyButton.addEventListener('click', () => {
    applyPromo(promoInput.value);
  });

  const addQuantityButtons = cartList.querySelectorAll(
    'button[data-manipulate-quantity="add"]',
  );
  const reduceQuantityButtons = cartList.querySelectorAll(
    'button[data-manipulate-quantity="reduce"]',
  );
  const removeButtons = cartList.querySelectorAll(
    'button[data-product-id-remove]',
  );

  addQuantityButtons.forEach((button) => {
    button.addEventListener('click', () => {
      manipulateQuantity(button.dataset.productId, true);
    });
  });

  reduceQuantityButtons.forEach((button) => {
    button.addEventListener('click', () => {
      manipulateQuantity(button.dataset.productId, false);
    });
  });

  removeButtons.forEach((button) => {
    button.addEventListener(
      'click',
      removeItemFromCart.bind(null, button.dataset.productIdRemove),
    );
  });
};

const applyPromo = async (promo) => {
  const promoCodes = await getPromoCodes();

  const promoObject = promoCodes.find((promoCode) => promoCode.code === promo);

  if (!promoObject) return;

  localStorage.setItem('promo-code', JSON.stringify(promoObject));

  renderCart();
};

const getPromoCodes = async () => {
  const request = await fetch('../../data.json');

  if (!request.ok) {
    throw new Error('Error fetching the data, please try again later...');
  }

  const data = await request.json();

  return data.promoCodes;
};

renderCart();
