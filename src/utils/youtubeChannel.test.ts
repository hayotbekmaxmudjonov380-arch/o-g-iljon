import test from 'node:test';
import assert from 'node:assert/strict';
import { getTopicYouTubeUrl } from './youtubeChannel.ts';

test('getTopicYouTubeUrl prefers configured https channel URL when provided', () => {
  const url = getTopicYouTubeUrl(
    '3-§. Molekulyar-kinetik nazariya',
    9,
    'https://www.youtube.com/@BasicFizika'
  );
  assert.equal(url, 'https://www.youtube.com/@BasicFizika');
});

test('getTopicYouTubeUrl strips leading section marker and builds physics search URL', () => {
  const url = getTopicYouTubeUrl('12-§. Ideal gaz holat tenglamasi', 9, '');
  assert.ok(url.startsWith('https://www.youtube.com/results?search_query='));
  const decoded = decodeURIComponent(url);
  assert.ok(decoded.includes('fizika 9-sinf Ideal gaz holat tenglamasi video dars'));
});

test('getTopicYouTubeUrl falls back cleanly for blank topic title', () => {
  const url = getTopicYouTubeUrl('   ', undefined, '');
  assert.equal(url, 'https://www.youtube.com/results?search_query=fizika+video+darslar');
});
