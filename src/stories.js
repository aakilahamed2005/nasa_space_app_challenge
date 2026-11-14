import {reviewedContent} from './reviewedContent';
import {storyMedia} from './storyMedia';
import {challengeSources} from './challengeSources';

// Only reviewed entries enter cards, routes, search, quizzes, and next-story links.
export const stories = reviewedContent.map((entry, index) => {
  const [prompt, correctAnswer, wrong1, wrong2, explanation] = entry.quiz;
  const correct = index % 3;
  const answers = [wrong1, wrong2];
  answers.splice(correct, 0, correctAnswer);
  return {
    ...storyMedia[entry.id], ...entry, number:String(index + 1).padStart(2,'0'),
    prompt, answers, correct, explanation,
    chapters:[['Overview',entry.overview.join(' ')], ['Science',entry.sections.map(s=>s[1]).join(' ')], entry.legacy],
    links:entry.sourceIds.map(id=>[challengeSources[id].label,challengeSources[id].url]),
  };
});
