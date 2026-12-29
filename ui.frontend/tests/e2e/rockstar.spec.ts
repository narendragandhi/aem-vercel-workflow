import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const approval = JSON.parse(
  await readFile('../rockstar/approval.json', 'utf8'),
);

for (const target of [
  '/rockstar',
  pathToFileURL('../rockstar/rehearsal.html').href,
]) {
  test(
    'repair, exercise both routes, export and reset on ' + target,
    async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push(msg.text());
      });
      await page.goto(target);
      const button = (name: string) =>
        page.getByRole('button', { name, exact: true });
      const download = button('Export AEM model');
      await expect(download).toBeDisabled();
      await button('+ Add return route').click();
      await button('Approve').click();
      await expect(download).toBeDisabled();
      await button('Start another run').click();
      await button('Request changes').click();
      await expect(button('Approve')).toHaveCount(0);
      await button('Resubmit').click();
      await button('Approve').click();
      await expect(download).toBeEnabled();
      const pending = page.waitForEvent('download');
      await download.click();
      const file = await pending;
      expect(JSON.parse(await readFile((await file.path())!, 'utf8'))).toEqual(
        approval,
      );
      await button('Reset demo').click();
      await expect(download).toBeDisabled();
      await expect(page.getByText('Missing return route')).toBeVisible();
      expect(errors).toEqual([]);
    },
  );
}
