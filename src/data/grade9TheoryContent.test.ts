import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { TheoryBlock } from './grade7TheoryContent';
import { flattenGrade9Topics } from './grade9Curriculum';
import { GRADE_9_THEORY_CONTENT } from './grade9TheoryContent';

const CYRILLIC_RE = /[\u0400-\u04FF]/;

function assertCleanString(value: string, context: string) {
  assert.ok(value.trim().length > 0, `${context} must not be empty`);
  assert.ok(!value.includes('\xad'), `${context} must not contain soft hyphens`);
  assert.ok(
    !CYRILLIC_RE.test(value),
    `${context} must not contain Cyrillic characters: ${value}`
  );
}

test('Grade 9 theory content covers every curriculum topic with valid clean Uzbek blocks and assets', () => {
  const allTopics = flattenGrade9Topics();
  assert.equal(allTopics.length, 51);

  for (const topic of allTopics) {
    const blocks = GRADE_9_THEORY_CONTENT[topic.id];
    assert.ok(blocks && blocks.length > 0, `Missing Grade 9 theory for ${topic.id}`);
  }

  for (const [topicId, blocks] of Object.entries(GRADE_9_THEORY_CONTENT)) {
    assert.ok(
      allTopics.some((t) => t.id === topicId),
      `Unknown Grade 9 topicId: ${topicId}`
    );

    blocks.forEach((block: TheoryBlock, idx: number) => {
      const ctx = `${topicId}[${idx}] (${block.type})`;
      switch (block.type) {
        case 'sectionTitle':
        case 'paragraph':
        case 'definition':
          assertCleanString(block.text, ctx);
          break;
        case 'figure': {
          assertCleanString(block.caption, ctx);
          assert.ok(block.src.startsWith('/books/grade9/'), `${ctx} src path`);
          const diskPath = path.join(process.cwd(), 'public', block.src.slice(1));
          assert.ok(
            fs.existsSync(diskPath),
            `Figure asset missing on disk: ${diskPath}`
          );
          break;
        }
        case 'numberedList':
          if (block.intro) assertCleanString(block.intro, `${ctx}.intro`);
          assert.ok(block.items.length > 0, `${ctx} items non-empty`);
          block.items.forEach((item, j) => assertCleanString(item, `${ctx}[${j}]`));
          break;
        case 'keyTerms':
          assert.ok(block.terms.length > 0, `${ctx} terms non-empty`);
          block.terms.forEach((term, j) => assertCleanString(term, `${ctx}[${j}]`));
          break;
        case 'questions':
          assert.ok(block.items.length > 0, `${ctx} items non-empty`);
          block.items.forEach((item, j) => assertCleanString(item, `${ctx}[${j}]`));
          break;
        case 'example':
          if (block.title) assertCleanString(block.title, `${ctx}.title`);
          block.given.forEach((line, j) => assertCleanString(line, `${ctx}.given[${j}]`));
          block.find.forEach((line, j) => assertCleanString(line, `${ctx}.find[${j}]`));
          block.formula.forEach((line, j) => assertCleanString(line, `${ctx}.formula[${j}]`));
          block.solution.forEach((line, j) => assertCleanString(line, `${ctx}.solution[${j}]`));
          assertCleanString(block.answer, `${ctx}.answer`);
          break;
      }
    });
  }
});
