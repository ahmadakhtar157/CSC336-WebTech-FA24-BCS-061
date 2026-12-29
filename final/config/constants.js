// Personal numbers derived from Roll No: FA24-BCS-061
const ROLL_LAST_TWO = 61; // N = 61

const PRODUCT_SEED_COUNT = (ROLL_LAST_TWO % 5) + 8; // P = 9
const MAX_QTY_PER_ITEM = (ROLL_LAST_TWO % 5) + 3; // Q = 4
const FREE_SHIPPING_THRESHOLD = ROLL_LAST_TWO * 100; // T = 6100 (Rs.)
const SHIPPING_FEE = 200; // Standard shipping (Rs.)

module.exports = {
  ROLL_LAST_TWO,
  PRODUCT_SEED_COUNT,
  MAX_QTY_PER_ITEM,
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE
};
