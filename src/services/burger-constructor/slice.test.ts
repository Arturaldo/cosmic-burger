import { describe, expect, it } from 'vitest';

import { createApiAction } from '@services/test-actions';
import { bun, filling, otherBun, sauce } from '@services/test-data';

import {
  addIngredient,
  burgerConstructorReducer,
  clearConstructor,
  moveIngredient,
  removeIngredient,
} from './slice';

const emptyState = { bun: null, ingredients: [] };
const first = { ...filling, uid: 'first' };
const second = { ...sauce, uid: 'second' };
const filledState = { bun, ingredients: [first, second] };

describe('burgerConstructor reducer', () => {
  it('возвращает начальное состояние', () => {
    expect(burgerConstructorReducer(undefined, { type: 'unknown' })).toEqual(emptyState);
  });

  it('добавляет начинку в список и присваивает ей uid', () => {
    const state = burgerConstructorReducer(emptyState, addIngredient(filling));

    expect(state.bun).toBeNull();
    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0]).toMatchObject(filling);
    expect(state.ingredients[0].uid).toBeTruthy();
  });

  it('заменяет булку, не добавляя её в список', () => {
    const state = burgerConstructorReducer(filledState, addIngredient(otherBun));

    expect(state.bun).toMatchObject(otherBun);
    expect(state.ingredients).toEqual(filledState.ingredients);
  });

  it('удаляет ингредиент по uid', () => {
    const state = burgerConstructorReducer(filledState, removeIngredient('first'));

    expect(state.ingredients).toEqual([second]);
  });

  it('меняет порядок ингредиентов', () => {
    const state = burgerConstructorReducer(
      filledState,
      moveIngredient({ fromIndex: 0, toIndex: 1 })
    );

    expect(state.ingredients).toEqual([second, first]);
  });

  it('не меняет список при несуществующем индексе', () => {
    const state = burgerConstructorReducer(
      filledState,
      moveIngredient({ fromIndex: 5, toIndex: 0 })
    );

    expect(state).toEqual(filledState);
  });

  it('очищает конструктор', () => {
    expect(burgerConstructorReducer(filledState, clearConstructor())).toEqual(
      emptyState
    );
  });

  it('очищает конструктор после успешного заказа', () => {
    const action = createApiAction('executeMutation', 'createOrder', 'fulfilled');

    expect(burgerConstructorReducer(filledState, action)).toEqual(emptyState);
  });
});
