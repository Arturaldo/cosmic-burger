import { describe, expect, it } from 'vitest';

import { filling } from '@services/test-data';

import {
  clearViewedIngredient,
  ingredientDetailsReducer,
  setViewedIngredient,
} from './slice';

describe('ingredientDetails reducer', () => {
  it('возвращает начальное состояние', () => {
    expect(ingredientDetailsReducer(undefined, { type: 'unknown' })).toEqual({
      ingredient: null,
    });
  });

  it('запоминает просматриваемый ингредиент', () => {
    const state = ingredientDetailsReducer(
      { ingredient: null },
      setViewedIngredient(filling)
    );

    expect(state.ingredient).toEqual(filling);
  });

  it('сбрасывает просматриваемый ингредиент', () => {
    const state = ingredientDetailsReducer(
      { ingredient: filling },
      clearViewedIngredient()
    );

    expect(state.ingredient).toBeNull();
  });
});
