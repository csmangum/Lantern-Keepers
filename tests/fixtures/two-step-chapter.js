/** Tiny two-step sample chapter used to prove a new chapter needs no engine changes. */
export const twoStepChapter = {
  id: 'sample-two-step',
  title: 'Two steps',
  start: 'hello',
  steps: [
    {
      id: 'hello',
      type: 'say',
      text: 'The lanterns are lit.',
      next: 'goodbye',
    },
    {
      id: 'goodbye',
      type: 'say',
      text: 'The path is open.',
    },
  ],
};
