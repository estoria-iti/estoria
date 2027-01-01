import productsPromise from './shop/scripts.js';

const search = document.querySelector('#search');
const closeBtn = document.querySelector('#close-btn');
const searchInput = document.querySelector('#search-input');
const searchItemsContainer = document.querySelector('#search-results');
const recentSearchesContainer = document.querySelector('#recent-searches');
const keyWords = JSON.parse(localStorage.getItem('search')) || [];
let data;

const searchInputHandler = async (input) => {
  const inputValue = input.value.toLowerCase();

  if (!data) {
    data = await productsPromise;
  }

  const products = data.products;
  const searchProducts = [];
  products.forEach((product) => {
    if (product.searchKeywords.includes(inputValue)) {
      searchProducts.push(product);
    }
  });

  if (searchProducts.length > 0) {
    if (!keyWords.includes(inputValue)) {
      keyWords.push(inputValue);
    }
    localStorage.setItem('search', JSON.stringify(keyWords));
  }
  renderSearchItems(searchProducts.slice(0, 3));
  renderRecentSearches(keyWords);
};

searchInput.addEventListener('input', () => {
  searchInputHandler(searchInput);
});

const renderSearchItems = (products) => {
  searchItemsContainer.innerHTML = `
    <p class="text-xs font-medium text-paragraph mb-2">
      MATCHING COMPOSITIONS (${products.length})
    </p>
    <ul
      class="border-t border-r border-l border-outline"
      id="search-results-container"
    >
      ${products
        .map(
          (product) => `
          <li class="border-b border-outline">
            <article>
              <a
                href="#"
                class="flex items-center justify-between hover:bg-surface-container-low p-2 transition-all"
              >
                <div class="flex items-center gap-3">
                  <figure>
                    <img
                      class="w-12 h-12 object-cover"
                      src="../${product.thumbnail}"
                      alt="${product.images[0].alt}"
                    />
                  </figure>
                  <div>
                    <p class="text-xs font-medium text-outline mb-1">
                      ${product.name}
                    </p>
                    <p class="text-xs text-paragraph">
                      ${product.availableSizes[0]} • ${product.categoryLabel}
                    </p>
                  </div>
                </div>
                <div>
                  <p class="text-sm font-semibold text-outline">$${product.price}</p>
                </div>
              </a>
            </article>
          </li>
        `,
        )
        .join('')}
      </ul>
  `;
};

const renderRecentSearches = (keyWords) => {
  recentSearchesContainer.innerHTML = `
    <div class="flex justify-between items-center mb-4">
      <p class="text-xs text-paragraph font-medium">
        RECENT SEARCHES
      </p>
      ${
        keyWords.length > 0 &&
        `
        <button
        class="text-outline underline text-xs font-medium cursor-pointer"
        id="clear-button"
        >
          CLEAR
        </button>
        `
      }
      
    </div>
    <ul class="flex items-center gap-2 flex-wrap">
      ${keyWords
        .map(
          (key) => `
            <li
              class="border border-outline text-xs text-outline font-medium hover:bg-outline hover:text-surface-container-low transition-all"
            >
              <button class="py-1 px-4 cursor-pointer">${key}</button>
            </li>
        `,
        )
        .join('')}
      
    </ul>
  `;

  const buttons = recentSearchesContainer.querySelectorAll('ul button');
  const clearButton = recentSearchesContainer.querySelector('#clear-button');

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      searchInput.value = button.innerText;
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      searchInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });

  clearButton.addEventListener('click', () => {
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    searchInput.dispatchEvent(new Event('change', { bubbles: true }));
  });
};

renderRecentSearches(keyWords);

closeBtn.addEventListener('click', () => {
  search.remove();
});
