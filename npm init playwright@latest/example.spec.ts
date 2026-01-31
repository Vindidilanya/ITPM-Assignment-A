import { test, expect, Page } from "@playwright/test";

/**
 * Singlish to Sinhala Translation - Automated Test Suite
 * Generated from ITPM_Assignment_1.xlsx
 * 
 * Updated with improved output extraction logic to handle SwiftTranslator's UI
 */

const BASE_URL = "https://www.swifttranslator.com/";

// -------------------------
// Helper Functions
// -------------------------

/**
 * Types input text into the translator textarea
 */
async function typeInput(page: Page, inputText: string) {
  const inputBox = page.locator("textarea").first();
  await expect(inputBox).toBeVisible({ timeout: 15000 });

  // Clear existing content
  await inputBox.click();
  await inputBox.clear();

  if (inputText.length > 0) {
    // Type the text character by character with a small delay
    await inputBox.pressSequentially(inputText, { delay: 30 });
    
    // Give time for the translation to complete
    await page.waitForTimeout(1500);
  }
}

/**
 * Extracts Sinhala output from the page
 * Improved logic to handle SwiftTranslator's specific UI structure
 */
async function getSinhalaOutput(page: Page): Promise<string> {
  // Wait for Sinhala text to appear
  await page.waitForFunction(
    () => {
      const txt = document.body?.innerText || "";
      return /[\u0D80-\u0DFF]/.test(txt);
    },
    { timeout: 20000 }
  );

  // Strategy 1: Look for elements containing "Sinhala" label
  try {
    const sinhalaSection = page.locator('div').filter({ hasText: /^Sinhala$/i }).first();
    if (await sinhalaSection.count() > 0) {
      const parent = sinhalaSection.locator('..').first();
      const fullText = await parent.textContent();
      
      if (fullText) {
        // Extract text after "Sinhala" label, remove UI elements like "Copy", "Clear"
        const sinhalaIndex = fullText.toLowerCase().indexOf('sinhala');
        if (sinhalaIndex !== -1) {
          const textAfterLabel = fullText.substring(sinhalaIndex + 7).trim();
          const cleaned = textAfterLabel
            .replace(/Copy|Clear|🗑️|📋/g, '')
            .trim()
            .split('\n')[0]; // Take first line only
          
          if (cleaned && /[\u0D80-\u0DFF]/.test(cleaned)) {
            return cleaned;
          }
        }
      }
    }
  } catch (e) {
    console.log("Strategy 1 failed, trying alternative methods");
  }

  // Strategy 2: Extract the longest Sinhala line from body text
  const bodyText = await page.locator("body").innerText();
  const lines = bodyText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const sinhalaLines = lines.filter((l) => /[\u0D80-\u0DFF]/.test(l));
  
  // Remove common UI text
  const filteredLines = sinhalaLines.filter(
    (l) => !l.includes('Copy') && !l.includes('Clear') && l.length > 2
  );

  // Sort by length and return the longest (likely the translation output)
  filteredLines.sort((a, b) => b.length - a.length);

  return filteredLines[0] || "";
}

/**
 * Checks if output contains expected Sinhala words
 */
function containsSinhalaWords(output: string, expected: string): boolean {
  // Extract Sinhala words from expected output
  const sinhalaWords = expected.match(/[\u0D80-\u0DFF]+/g) || [];
  
  // Check if most words are present (allowing for minor variations)
  const foundWords = sinhalaWords.filter(word => output.includes(word));
  
  // Consider it a match if at least 70% of words are found
  return foundWords.length >= Math.ceil(sinhalaWords.length * 0.7);
}

// -------------------------
// TEST CASES
// -------------------------

test.describe("Singlish to Sinhala Translator - Functional Tests", () => {
  
  // POSITIVE FUNCTIONAL TESTS
  
  test("Pos_Fun_0001 - Convert a simple daily usage sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "api panthi yamu";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("අපි");
    expect.soft(output).toContain("පන්ති");
    expect.soft(output).toContain("යමු");
  });

  test("Pos_Fun_0002 - Convert an interrogative greeting sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eyaa hodhin dha?";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("එයා");
    expect.soft(output).toContain("හොදින්");
    expect.soft(output).toMatch(/ද\?/);
  });

  test("Pos_Fun_0003 - Convert a simple imperative command sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "oyaa anith paeththata haerenna";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("ඔයා");
    expect.soft(output).toContain("අනිත්");
    expect.soft(output).toContain("පැත්ත");
  });

  test("Pos_Fun_0004 - Convert an interrogative greeting sentence (home)", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eyaa adha gedhara innawadha?";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("එයා");
    expect.soft(output).toContain("අද");
    expect.soft(output).toContain("ගෙදර");
    expect.soft(output).toContain("ඉන්න");
  });

  test("Pos_Fun_0005 - Convert a compound sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "api kaeema kaalaa biima bonawaa.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("අපි");
    expect.soft(output).toContain("කෑම");
    expect.soft(output).toContain("කාලා");
    expect.soft(output).toContain("බීම");
  });

  test("Pos_Fun_0006 - Convert an imperative command sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eeka gaena poddak balanna.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("ඒක");
    expect.soft(output).toContain("ගැන");
    expect.soft(output).toContain("පොඩ්ඩක්");
    expect.soft(output).toContain("බලන්න");
  });

  test("Pos_Fun_0007 - Convert a complex sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eyaa inna kiyapu nisaa mama gedhara nathara unaa";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("එයා");
    expect.soft(output).toContain("ඉන්න");
    expect.soft(output).toContain("නිසා");
    expect.soft(output).toContain("මම");
    expect.soft(output).toContain("ගෙදර");
  });

  test("Pos_Fun_0008 - Convert a present tense sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mama dan lecture eka ahagena saha balaagena inne.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මම");
    expect.soft(output).toContain("lecture");
    expect.soft(output).toContain("ඉන්නේ");
  });

  test("Pos_Fun_0009 - Convert a past tense sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "aeya mata kalin call ekak gaththaa.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("ඇය");
    expect.soft(output).toContain("මට");
    expect.soft(output).toContain("call");
    expect.soft(output).toContain("ගත්තා");
  });

  test("Pos_Fun_0010 - Convert a future tense sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "oyaa adha meeting ekata giyaanam hodhayi.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("ඔයා");
    expect.soft(output).toContain("meeting");
    expect.soft(output).toContain("හොදයි");
  });

  test("Pos_Fun_0011 - Convert a negative sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mata adha panthi yanna baehae.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මට");
    expect.soft(output).toContain("අද");
    expect.soft(output).toContain("පන්ති");
    expect.soft(output).toContain("බැහැ");
  });

  test("Pos_Fun_0012 - Convert a polite request sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "puluvannam anee mata ee image eka evanna.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("පුලුවන්නම්");
    expect.soft(output).toContain("මට");
    expect.soft(output).toContain("image");
    expect.soft(output).toContain("එවන්න");
  });

  test("Pos_Fun_0013 - Convert an informal conversational question", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eyaa harima lassanayi nedha?";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("එයා");
    expect.soft(output).toContain("හරිම");
    expect.soft(output).toContain("ලස්සන");
  });

  test("Pos_Fun_0014 - Convert a plural pronoun sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "anna Lecturer lecture hall ekata giyaa.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("අන්න");
    expect.soft(output).toContain("Lecturer");
    expect.soft(output).toContain("ගියා");
  });

  test("Pos_Fun_0015 - Convert a mixed Singlish and English sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eyaata document tika upload karanna thiyenavaa kiyalaa kivvaa.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("එයාට");
    expect.soft(output).toContain("document");
    expect.soft(output).toContain("upload");
    expect.soft(output).toContain("කිව්වා");
  });

  test("Pos_Fun_0016 - Convert a sentence containing a place name", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mama Negombo valata travel karanna aasayi";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මම");
    expect.soft(output).toContain("Negombo");
    expect.soft(output).toContain("travel");
  });

  test("Pos_Fun_0017 - Convert a sentence with time format", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "Drama eka 9.00 PM ta patan gannavaa.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("Drama");
    expect.soft(output).toContain("9.00");
    expect.soft(output).toContain("PM");
    expect.soft(output).toContain("පටන්");
  });

  test("Pos_Fun_0018 - Convert a sentence with currency value", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "kaeema eka Rs. 450 yi.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("කෑම");
    expect.soft(output).toContain("Rs");
    expect.soft(output).toContain("450");
  });

  test("Pos_Fun_0019 - Convert a sentence with extra spaces", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mama cricket practice yanna hadhannee.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මම");
    expect.soft(output).toContain("cricket");
    expect.soft(output).toContain("practice");
  });

  test("Pos_Fun_0020 - Convert a multi-line input sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mama campus ekee inne. oyaa enavadha naedhdha?";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මම");
    expect.soft(output).toContain("campus");
    expect.soft(output).toContain("ඔයා");
  });

  test("Pos_Fun_0021 - Convert a future plan sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "ammaa next week party ekak organize karanavaa kivvaa.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("අම්මා");
    expect.soft(output).toContain("party");
    expect.soft(output).toContain("කිව්වා");
  });

  test("Pos_Fun_0022 - Convert a sentence with repeated emphasis words", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "anee eeka godak lassanayi.";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("අනේ");
    expect.soft(output).toContain("ඒක");
    expect.soft(output).toContain("ගොඩක්");
  });

  test("Pos_Fun_0023 - Convert a long paragraph-style input", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mata adha university eke lecture class ekak thibunaa. eeka godak vatina ekak nisa maayi haemooma ahagena hitiyee. passe api gedhara giyaa";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මට");
    expect.soft(output).toContain("university");
    expect.soft(output).toContain("ගෙදර");
  });

  test("Pos_Fun_0024 - Convert an informal exclamation", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "maru waedak yaaluvee, oyaanam dhakshayek!";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect.soft(output).toContain("මරු");
    expect.soft(output).toContain("යාලුවේ");
    expect.soft(output).toContain("ඔයානම්");
  });

  // NEGATIVE FUNCTIONAL TESTS

  test("Neg_Fun_0001 - Handle input with no spaces between words", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "apipansalyanawaa";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0002 - Handle sentence with heavy spelling mistakes", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mam gdra ynav";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0003 - Handle mixed slang and spelling errors", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "anee mam clz ynne na sayuri";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0004 - Handle sentence without grammatical structure", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "eyaa yanavaa kivva lectures";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0005 - Handle incorrect tense construction", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "api adha yanna";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0006 - Handle repeated unnecessary characters", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mamaaaa pansal giyaaa";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0007 - Handle mixed English dominance", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "mn kaeema kanna late because my bada very full";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0008 - Handle multi-line broken sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "aeya kadeeta \n\nyanavaa\n\nadha";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0009 - Handle numeric noise in sentence", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "api 250 ta gedharin pitath venavaa";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });

  test("Neg_Fun_0010 - Handle unsupported chat shorthand", async ({ page }) => {
    await page.goto(BASE_URL);
    const input = "how r u? is it okay?";
    await typeInput(page, input);
    
    const output = await getSinhalaOutput(page);
    console.log(`Output: ${output}`);
    
    expect(output.length).toBeGreaterThan(0);
  });
});