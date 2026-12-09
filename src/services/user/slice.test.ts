import { afterEach, describe, expect, it, vi } from 'vitest';

import { createApiAction } from '@services/test-actions';
import { userLoggedOut } from '@services/user/actions';
import { REFRESH_TOKEN_COOKIE } from '@utils/constants';
import { deleteCookie, setCookie } from '@utils/cookies';

import { forgotPasswordVisited, resetPasswordCompleted, userReducer } from './slice';

const user = { name: 'Тест', email: 'test@example.com' };
const guestState = { user: null, isAuthChecked: false, isForgotPasswordVisited: false };
const authorizedState = { ...guestState, user, isAuthChecked: true };

describe('user reducer', () => {
  afterEach(() => {
    deleteCookie(REFRESH_TOKEN_COOKIE);
    vi.resetModules();
  });

  it('без refreshToken считает авторизацию проверенной', () => {
    expect(userReducer(undefined, { type: 'unknown' })).toEqual({
      ...guestState,
      isAuthChecked: true,
    });
  });

  it('с refreshToken ждёт проверки авторизации', async () => {
    setCookie(REFRESH_TOKEN_COOKIE, 'token', 60);
    // Начальное состояние читает cookie при загрузке модуля.
    vi.resetModules();
    const { userReducer: freshReducer } = await import('./slice');

    expect(freshReducer(undefined, { type: 'unknown' })).toEqual(guestState);
  });

  it('запоминает запрос письма для сброса пароля', () => {
    const state = userReducer(guestState, forgotPasswordVisited());

    expect(state.isForgotPasswordVisited).toBe(true);
  });

  it('сбрасывает признак после смены пароля', () => {
    const state = userReducer(
      { ...guestState, isForgotPasswordVisited: true },
      resetPasswordCompleted()
    );

    expect(state.isForgotPasswordVisited).toBe(false);
  });

  it('удаляет пользователя при принудительном выходе', () => {
    expect(userReducer(authorizedState, userLoggedOut()).user).toBeNull();
  });

  it.each([
    ['executeMutation', 'registerUser'],
    ['executeMutation', 'loginUser'],
    ['executeQuery', 'getUser'],
  ] as const)('авторизует пользователя после %s %s', (operation, endpointName) => {
    const action = createApiAction(operation, endpointName, 'fulfilled', { user });

    expect(userReducer(guestState, action)).toEqual(authorizedState);
  });

  it('завершает проверку авторизации при ошибке getUser', () => {
    const action = createApiAction('executeQuery', 'getUser', 'rejected');

    expect(userReducer(authorizedState, action)).toEqual({
      ...guestState,
      isAuthChecked: true,
    });
  });

  it('обновляет данные пользователя', () => {
    const updatedUser = { ...user, name: 'Новое имя' };
    const action = createApiAction('executeMutation', 'updateUser', 'fulfilled', {
      user: updatedUser,
    });

    expect(userReducer(authorizedState, action).user).toEqual(updatedUser);
  });

  it('удаляет пользователя после выхода', () => {
    const action = createApiAction('executeMutation', 'logoutUser', 'fulfilled');

    expect(userReducer(authorizedState, action).user).toBeNull();
  });
});
