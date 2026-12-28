const productsList = document.querySelector('#products-list');

export default (products) => {
  productsList.innerHTML = '';
  productsList.innerHTML = products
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
              >
                ADD TO CART
              </button>
              <button
                class="cursor-pointer py-4 w-13.75 border-l hover:bg-outline hover:text-surface-container-low transition-all"
              >
                →
              </button>
            </div>
          </article>
        </li>
    `;
    })
    .join('');
};
