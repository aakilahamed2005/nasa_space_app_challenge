import {reviewedContent} from './reviewedContent';
import {challengeSources} from './challengeSources';

export const missionDetails = Object.fromEntries(reviewedContent.map(entry=>[entry.id, {
  ...entry,
  sections:entry.sections.map(([title,paragraph])=>({title, paragraphs:[paragraph]})),
  sources:entry.sourceIds.map(id=>[challengeSources[id].label,challengeSources[id].url]),
}]));
