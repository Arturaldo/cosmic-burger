/** Общие тестовые данные для тестов слайсов. */
import type { TIngredient } from '@utils/types';

const createIngredient = (
  _id: string,
  name: string,
  type: TIngredient['type']
): TIngredient => ({
  _id,
  name,
  type,
  proteins: 10,
  fat: 20,
  carbohydrates: 30,
  calories: 40,
  price: 100,
  image: `${_id}.png`,
  image_large: `${_id}-large.png`,
  image_mobile: `${_id}-mobile.png`,
  __v: 0,
});

export const bun = createIngredient('bun-1', 'Булка', 'bun');
export const otherBun = createIngredient('bun-2', 'Другая булка', 'bun');
export const filling = createIngredient('main-1', 'Котлета', 'main');
export const sauce = createIngredient('sauce-1', 'Соус', 'sauce');
