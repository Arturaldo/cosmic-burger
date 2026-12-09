import { describe, expect, it } from 'vitest';

import { createApiAction } from '@services/test-actions';

import { clearOrderError, closeOrderModal, orderReducer } from './slice';

const initialState = { number: null, isModalOpen: false, error: null };
const openedState = { number: 123, isModalOpen: true, error: null };
const failedState = { ...initialState, error: 'Ошибка' };

describe('order reducer', () => {
  it('возвращает начальное состояние', () => {
    expect(orderReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('закрывает модальное окно и сбрасывает номер заказа', () => {
    expect(orderReducer(openedState, closeOrderModal())).toEqual(initialState);
  });

  it('очищает ошибку', () => {
    expect(orderReducer(failedState, clearOrderError())).toEqual(initialState);
  });

  it('сбрасывает прошлую ошибку при отправке заказа', () => {
    const action = createApiAction('executeMutation', 'createOrder', 'pending');

    expect(orderReducer(failedState, action)).toEqual(initialState);
  });

  it('сохраняет номер и открывает окно после успешного заказа', () => {
    const action = createApiAction('executeMutation', 'createOrder', 'fulfilled', {
      order: { number: 123 },
    });

    expect(orderReducer(initialState, action)).toEqual(openedState);
  });

  it('записывает ошибку при неудачном заказе', () => {
    const action = createApiAction('executeMutation', 'createOrder', 'rejected');

    expect(orderReducer(openedState, action)).toEqual({
      ...initialState,
      error: 'Не удалось оформить заказ. Попробуйте ещё раз.',
    });
  });
});
