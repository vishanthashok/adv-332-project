import { coachingGuides } from './coachingGuides';
import type { Drawing } from './data';

type Topic = 'Team shape' | 'Passing options' | 'Finishing' | 'Transition';
type FrameLabel = { x: number; y: number; text: string; player?: [number, number] };

export type StudyChapter = {
  start: number;
  end: number;
  frame: number;
  title: string;
  topic: Topic;
  note: string;
  cue: string;
  poster?: string;
  marks?: Drawing[];
  labels?: FrameLabel[];
};

export type FilmStudy = {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  duration: number;
  source: string;
  poster: string;
  credit: string;
  reviewId?: string;
  chapters: StudyChapter[];
};

const psgChapters: Pick<StudyChapter, 'title' | 'topic' | 'cue'>[] = [
  { title: 'Defend the wide pass', topic: 'Team shape', cue: 'The nearest player presses. The next player covers the pass inside.' },
  { title: 'Prepare for the finish', topic: 'Finishing', cue: 'Set your body before the ball arrives so you can pick a corner.' },
  { title: 'Break forward together', topic: 'Transition', cue: 'Look forward first, then support the next pass.' },
  { title: 'Give the passer another angle', topic: 'Passing options', cue: 'Move out from behind the defender before calling for the ball.' },
  { title: 'Recover inside', topic: 'Team shape', cue: 'Take the inside route so you can see the runner and protect the goal.' },
  { title: 'Arrive for the cutback', topic: 'Finishing', cue: 'Time your run to meet the pass.' },
];

export const filmStudies: FilmStudy[] = [
  {
    id: 'psg-barcelona',
    title: 'PSG vs Barcelona',
    subtitle: 'Match highlights',
    summary: 'Six clips on defensive cover, quick transitions and finishing.',
    duration: 791.73,
    source: '/psg-barcelona-demo.mp4',
    poster: '/psg-demo-poster.jpg',
    credit: 'CBS Sports Golazo · User-supplied extended highlights',
    reviewId: 'psg-barcelona-demo',
    chapters: coachingGuides.map((guide, index) => ({
      ...psgChapters[index],
      start: guide.start,
      end: guide.end,
      frame: guide.freeze,
      note: guide.explanation,
      poster: `/psg-clips/psg-${index + 1}.jpg`,
      marks: guide.drawings,
      labels: guide.labels.map(label => ({ ...label, text: label.text.toLowerCase() })),
    })),
  },
  {
    id: 'passing-options',
    title: 'Passing options and the 2-v-1',
    subtitle: 'Tactical breakdown',
    summary: 'A short breakdown of how to find the spare player and compare the two teams’ shapes.',
    duration: 40.86,
    source: '/studies/passing-options.mp4',
    poster: '/studies/passing-options.jpg',
    credit: 'User-supplied recording · Original tactical graphics are part of the video',
    chapters: [
      {
        start: 0, end: 3, frame: 1,
        title: 'Start with the team shape', topic: 'Team shape',
        note: 'The wide angle shows the players around midfield and two teammates available near the touchline.',
        cue: 'Scan away from the ball before choosing your next pass.',
        labels: [{ x: 29, y: 39, text: 'Wide support' }, { x: 57, y: 47, text: 'Second option' }],
      },
      {
        start: 5, end: 14, frame: 12,
        title: 'Compare four passing routes', topic: 'Passing options',
        note: 'The four panels compare short options around midfield with longer passes across the field.',
        cue: 'Look at how each pass changes the receiving player’s options.',
        labels: [{ x: 28, y: 7, text: 'Short route' }, { x: 78, y: 7, text: 'Wide outlet' }],
      },
      {
        start: 15, end: 21, frame: 16,
        title: 'Watch the play at speed', topic: 'Passing options',
        note: 'The recording returns to the wide camera and lets the play run through without the route diagrams.',
        cue: 'Pick a player off the ball and follow their movement.',
        labels: [{ x: 25, y: 33, text: 'Wide support', player: [25, 39] }],
      },
      {
        start: 22, end: 34, frame: 28,
        title: 'Spot the 2-v-1', topic: 'Passing options',
        note: 'Two green circles mark nearby teammates. The red circle marks the defender they can play around.',
        cue: 'Draw the defender toward one teammate before playing to the other.',
        labels: [
          { x: 22, y: 22.5, text: 'Defender', player: [22, 24.6] },
          { x: 27, y: 34.8, text: 'Option 1', player: [27.5, 37.6] },
          { x: 52, y: 39.5, text: 'Option 2', player: [52, 43] },
        ],
      },
      {
        start: 35, end: 40.5, frame: 39,
        title: 'Compare both team shapes', topic: 'Team shape',
        note: 'The video traces each side in turn. Compare how far apart the lines are and where a receiver could find space.',
        cue: 'Find the space between the lines, then check who can receive there.',
        labels: [{ x: 45, y: 29, text: 'Space between lines' }],
      },
    ],
  },
];

export function studyCoverage(chapters: StudyChapter[], duration: number) {
  let seconds = 0;
  let lastEnd = 0;
  for (const chapter of [...chapters].sort((first, second) => first.start - second.start)) {
    const end = Math.min(duration, chapter.end);
    const start = Math.max(lastEnd, chapter.start);
    seconds += Math.max(0, end - start);
    lastEnd = Math.max(lastEnd, end);
  }
  return seconds;
}
