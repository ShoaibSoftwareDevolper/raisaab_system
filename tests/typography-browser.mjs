import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {chromium} from 'playwright';
const browser = await chromium.launch({executablePath:path.resolve('node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell'),args:['--no-sandbox']});
try {
 const page = await browser.newPage();
 const source = ts.transpileModule(fs.readFileSync('remotion/mg/typography.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 await page.addScriptTag({content:'var exports = {};\n'+source});
 const font = fs.readFileSync('public/assets/fonts/Inter.ttf').toString('base64');
 const result = await page.evaluate(async font=>{
  document.fonts.add(await new FontFace('Inter',`url(data:font/ttf;base64,${font})`,{weight:'100 900'}).load());
  const {textWidth,fitTextSize}=exports;
  const size=fitTextSize('UNDERSTAND',230,850,'Inter',800);
  const first=textWidth('BUSINESS',160,'Inter',800);
  textWidth('Some other string',52,'Inter',700);
  return {size,width:textWidth('UNDERSTAND',size,'Inter',800),wide:textWidth('WWW',100,'Inter',800),narrow:textWidth('iii',100,'Inter',800),first,again:textWidth('BUSINESS',160,'Inter',800),small:fitTextSize('Hi',40,850,'Inter',800)};
 },font);
 assert.ok(result.width<=850);
 assert.ok(result.size<230);
 assert.ok(result.wide>result.narrow*2);
 assert.equal(result.small,40);
 assert.equal(result.first,result.again);
 console.log('Typography browser checks passed: actual glyph widths, safe fitting, no enlargement, stable measurements.');
} finally {await browser.close();}
