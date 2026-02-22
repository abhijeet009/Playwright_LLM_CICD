import { chromium } from '@playwright/test';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function findLocator(stepText: string, url: string) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url);

  const html = await page.content();

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: "Return only JSON. Find best Playwright locator."
      },
      {
        role: "user",
        content: `
Step: "${stepText}"

HTML:
${html}

Return JSON like:
{
  "locatorType": "getByRole | getByLabel | css",
  "value": "..."
}
`
      }
    ]
  });

  await browser.close();

  return JSON.parse(response.choices[0].message.content!);
}