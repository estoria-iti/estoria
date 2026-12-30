import renderProducts from './renderProducts.js';

export const validateMinPrice = (minInput, maxInput) => {
  if (+minInput.value >= +maxInput.value) {
    minInput.value = +maxInput.value - 5;
  }
};

export const validateMaxPrice = (maxInput, minInput) => {
  if (+maxInput.value <= +minInput.value) {
    maxInput.value = +minInput.value + 5;
  }
};
