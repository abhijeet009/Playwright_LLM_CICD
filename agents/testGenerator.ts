// agents/testGenerator.ts
import OpenAI from 'openai';
import * as fs from 'fs';
import * as path from 'path';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function generateTestFromCase(testcasePath: string): Promise<string> {
  const testCase = JSON.parse(fs.readFileSync(testcasePath, 'utf-8'));
  
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content: "You are a Playwright test code generator. Generate only valid Playwright test code."
      },
      {
        role: "user",
        content: `Generate a Playwright test based on this test case:\n${JSON.stringify(testCase, null, 2)}\n\nReturn only the test code, no explanations.`
      }
    ]
  });

  return response.choices[0].message.content || '';
}

export async function generateAllTests() {
  const testcaseDir = './testcases';
  const outputDir = './tests/generated';
  
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const files = fs.readdirSync(testcaseDir).filter(f => f.endsWith('.json'));
  

  
  for (const file of files) {
    const testcasePath = path.join(testcaseDir, file);
    const testCode = await generateTestFromCase(testcasePath);
    const outputFile = path.join(outputDir, file.replace('.json', '.spec.ts'));
    fs.writeFileSync(outputFile, testCode);
    console.log(`Generated: ${outputFile}`);
  }
}