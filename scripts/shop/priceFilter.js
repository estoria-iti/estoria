import renderProducts from './renderProducts.js';

export const validateMinPrice = (minInput, maxInput) => {
  if (+minInput.value >= +maxInput.value) {
    minInput.value = +maxInput.value - 5;
  } else if (+minInput.value < 0) {
    minInput.value = 0;
  }
};

export const validateMaxPrice = (maxInput, minInput) => {
  if (+maxInput.value <= +minInput.value) {
    maxInput.value = +minInput.value + 5;
  } else if (+maxInput.value > 300) {
    maxInput.value = 300;
  }
};
