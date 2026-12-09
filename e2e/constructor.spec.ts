import { expect, test } from '@playwright/test';

import type { Locator } from '@playwright/test';

const BUN = {
  name: 'Краторная булка N-200i',
  price: 1255,
};

const FILLING = {
  name: 'Хрустящие минеральные кольца',
  price: 300,
  nutrition: [
    ['Калории,ккал', '986'],
    ['Белки, г', '808'],
    ['Жиры, г', '689'],
    ['Углеводы, г', '609'],
  ],
};

const ORDER_NUMBER = '12345';

test.describe('Страница «Конструктор»', () => {
  let bunCard: Locator;
  let fillingCard: Locator;
  let constructorSection: Locator;
  let dropArea: Locator;
  let orderButton: Locator;
  let modal: Locator;
  let closeButton: Locator;

  test.beforeEach(async ({ context, page, baseURL }) => {
    // Все запросы к API берутся из HAR; незамоканный запрос будет прерван.
    await page.routeFromHAR('e2e/hars/constructor.har', {
      url: '**/api/**',
      notFound: 'abort',
    });
    await context.addCookies([
      { name: 'accessToken', value: 'Bearer%20test', url: baseURL },
      { name: 'refreshToken', value: 'test', url: baseURL },
    ]);
    await page.goto('/');

    const ingredientsSection = page.getByRole('region', { name: 'Список ингредиентов' });

    bunCard = ingredientsSection.getByRole('article').filter({ hasText: BUN.name });
    fillingCard = ingredientsSection
      .getByRole('article')
      .filter({ hasText: FILLING.name });
    constructorSection = page.getByRole('region', { name: 'Конструктор бургера' });
    dropArea = page.getByTestId('constructor-drop-area');
    orderButton = constructorSection.getByRole('button', { name: 'Оформить заказ' });
    modal = page.getByRole('dialog');
    closeButton = modal.getByRole('button', { name: 'Закрыть' });
  });

  test('перетаскивание ингредиентов в конструктор', async () => {
    await expect(orderButton).toBeDisabled();

    await bunCard.dragTo(dropArea);
    await fillingCard.dragTo(dropArea);

    await expect(constructorSection.getByText(`${BUN.name} (верх)`)).toBeVisible();
    await expect(constructorSection.getByText(`${BUN.name} (низ)`)).toBeVisible();
    await expect(constructorSection.getByRole('listitem')).toContainText(FILLING.name);
    await expect(
      constructorSection.getByText(String(BUN.price * 2 + FILLING.price), {
        exact: true,
      })
    ).toBeVisible();
    await expect(orderButton).toBeEnabled();
  });

  test('модальное окно с данными ингредиента открывается и закрывается', async () => {
    await fillingCard.click();

    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await expect(modal.getByRole('heading', { name: FILLING.name })).toBeVisible();

    const nutritionItems = modal.getByRole('listitem');

    await expect(nutritionItems).toHaveText(
      FILLING.nutrition.map(([title, value]) => `${title}${value}`)
    );

    await closeButton.click();

    await expect(modal).toBeHidden();
  });

  test('модальное окно с данными заказа открывается и закрывается', async () => {
    await bunCard.dragTo(dropArea);
    await fillingCard.dragTo(dropArea);
    await orderButton.click();

    await expect(modal.getByText(ORDER_NUMBER)).toBeVisible();
    await expect(modal.getByText('идентификатор заказа')).toBeVisible();

    await closeButton.click();

    await expect(modal).toBeHidden();
    // После заказа конструктор очищается.
    await expect(orderButton).toBeDisabled();
  });
});
