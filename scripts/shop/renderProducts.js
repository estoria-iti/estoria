import addToCart from '../cart/add-to-cart.js';
import addProductToSession from '../add-product-to-session.js';

const productsList = document.querySelector('#products-list');
const activeFiltersContainer = document.querySelector(
  '#active-filters-wrapper',
);
const paginationList = document.querySelector('#pagination-list');
export const productAddToCartButtons = [];

const ITEMS_PER_PAGE = 6;
let paginatedProducts = [];
let currentPage = 0;
let currentActiveFilters = [];

const renderPagination = () => {
  if (paginatedProducts.length <= 1) {
    paginationList.innerHTML = '';
    return;
  }

  paginationList.innerHTML = paginatedProducts
    .map((_, i) => {
      const isActive = i === currentPage;
      const stateClasses = isActive
        ? 'text-outline underline font-medium'
        : 'text-paragraph hover:text-outline hover:underline';

      return `
        <li>
          <button
            data-page="${i}"
            class="text-sm cursor-pointer p-2 ${stateClasses}"
          >
            ${i + 1}
          </button>
        </li>
      `;
    })
    .join('');
};

const renderPage = (pageIndex) => {
  currentPage = pageIndex;
  const pageProducts = paginatedProducts[pageIndex] ?? [];

  renderPagination();

  if (pageProducts.length === 0) {
    productsList.innerHTML = `
      <li class="col-span-full text-center text-sm text-paragraph py-12">
        No products match your filters.
      </li>
    `;
    return;
  }

  productsList.innerHTML = pageProducts
    .map((product) => {
      const badgeLabel = product.badges?.[0]?.label;
      const badgeHTML = badgeLabel
        ? `<span
            class="text-xs font-medium text-surface py-1 px-2 bg-primary absolute top-4 left-4"
          >${badgeLabel}</span>`
        : '';

      return `
      <li>
        <article class="border relative">
          ${badgeHTML}
          <figure class="p-4">
            <img
              src="../${product.images[0].url}"
              alt="${product.images[0].alt}"
              class="block w-full mb-4.5"
            />
            <figcaption
              class="text-xs font-medium text-outline text-center"
            >
              ${product.name}
            </figcaption>
          </figure>
          <h3
            class="font-sans text-md font-semibold text-outline text-center pb-1"
          >
            $${product.price}
          </h3>

          <div class="mt-6 flex items-center border-t">
            <button
              class="cursor-pointer py-4 w-full hover:bg-outline hover:text-surface-container-low transition-all"
              data-product="${product.id}"
            >
              ADD TO CART
            </button>
            <button
              class="py-4 w-13.75 border-l hover:bg-outline hover:text-surface-container-low transition-all text-center"
              href="/pages/product-details.html"
              data-product-navigation="${product.id}"
            >
              →
            </button>
          </div>
        </article>
      </li>
    `;
    })
    .join('');

  const addToCartButtons = productsList.querySelectorAll(
    'button[data-product]',
  );
  const goToProductsPageButtons = productsList.querySelectorAll(
    'button[data-product-navigation]',
  );

  goToProductsPageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      addProductToSession(button.dataset.productNavigation);
    });
  });

  addToCartButtons.forEach((button) => {
    button.addEventListener('click', () => {
      addToCart(pageProducts, button.dataset.product);
    });
  });
};

paginationList.addEventListener('click', (e) => {
  const button = e.target.closest('button[data-page]');
  if (!button) return;

  const pageIndex = Number(button.dataset.page);
  if (pageIndex === currentPage) return;

  renderPage(pageIndex);
});

export default (products) => {
  paginatedProducts = [];
  for (let i = 0; i < products.length; i += ITEMS_PER_PAGE) {
    paginatedProducts.push(products.slice(i, i + ITEMS_PER_PAGE));
  }

  renderPage(0);
};

activeFiltersContainer.addEventListener('click', (e) => {
  const filterBtn = e.target.closest('button[data-filter]');
  if (filterBtn) {
    clearFilter(filterBtn.dataset.filter, currentActiveFilters);
    return;
  }

  if (e.target.closest('button[data-clear-all]')) {
    [...currentActiveFilters].forEach((item) => item.input.click());
  }
});

export const renderActiveFilters = (activeFilters) => {
  currentActiveFilters = activeFilters;
  activeFiltersContainer.innerHTML = '';
  if (activeFilters.length === 0) return;

  activeFiltersContainer.innerHTML = `
    <p class="text-xs font-medium text-paragraph">ACTIVE FILTERS:</p>
    <ul class="flex gap-2 flex-wrap">
      ${activeFilters
        .map(
          (item) => `
        <li>
          <button
            data-filter="${item.value}"
            class="py-1 px-2 border border-outline cursor-pointer text-xs text-outline hover:bg-outline hover:text-surface-container-low transition-all"
          >
            <span>${item.value}</span>
            &ThickSpace;&ThickSpace;
            <span>x</span>
          </button>
        </li>
      `,
        )
        .join('')}
    </ul>
    <button
      data-clear-all
      class="text-xs font-medium text-outline underline cursor-pointer"
    >
      CLEAR ALL
    </button>
  `;
};

const clearFilter = (buttonValue, activeFilters) => {
  const filter = activeFilters.find((item) => item.value === buttonValue);
  if (filter) {
    filter.input.click();
  }
};
