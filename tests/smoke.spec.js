import { test, expect } from '@playwright/test';

test.describe('NY card smoke', () => {
    test('страница загружается без ошибок', async ({ page }) => {
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => {
            if (m.type() === 'error' && !m.text().includes('navigator.vibrate')) {
                errors.push(m.text());
            }
        });

        await page.goto('/');
        await page.waitForTimeout(2500);

        // ключевые элементы
        await expect(page.locator('#titleLine .letter').first()).toBeVisible();
        await expect(page.locator('#treeSvg')).toBeVisible();
        await expect(page.locator('#countdown')).toBeVisible();
        await expect(page.locator('canvas')).toBeVisible();

        // canvas реально рисует (не пустой)
        const hasPixels = await page.evaluate(() => {
            const c = document.getElementById('canvas');
            const ctx = c.getContext('2d');
            const d = ctx.getImageData(0, 0, c.width, c.height).data;
            for (let i = 3; i < d.length; i += 400) {
                if (d[i] > 0) return true;
            }
            return false;
        });
        expect(hasPixels).toBeTruthy();

        // клик запускает салют — счётчик растёт
        await page.mouse.click(640, 300);
        await page.waitForTimeout(300);
        const counter = await page.locator('#fwCounter').textContent();
        expect(counter).toMatch(/🎆|<b>\d+<\/b>/);

        expect(errors).toEqual([]);
    });

    test('?name= персонализирует заголовок', async ({ page }) => {
        await page.goto('/?name=%D0%90%D0%BD%D1%8F&lang=ru');
        await page.waitForTimeout(2000);
        const text = await page.locator('#titleLine').textContent();
        expect(text).toContain('Аня');
    });

    test('?lang=en переводит интерфейс', async ({ page }) => {
        await page.goto('/?lang=en');
        await page.waitForTimeout(2000);
        const text = await page.locator('#titleLine').textContent();
        expect(text).toContain('New Year');
    });

    test('?theme=love включает режим любви', async ({ page }) => {
        await page.goto('/?theme=love&name=%D5%8D%D5%B6%D5%B5%D5%A1');
        await page.waitForTimeout(2500);
        await expect(page.locator('body')).toHaveClass(/love/);
        const text = await page.locator('#titleLine').textContent();
        expect(text).toContain('Սիրով');
        expect(text).toContain('!');
        const wish = await page.locator('#wish').textContent();
        expect(wish.length).toBeGreaterThan(3);
    });
});
