const samples = [
  [
    "Machine Learning Foundations",
    "Beginner",
    [
      "Learning from examples",
      "A model learns patterns from examples. To estimate rent, collect apartment sizes and monthly prices. Size is the input feature and rent is the target.",
      "Which value does this model predict?",
      "Rent",
      "Size",
    ],
    [
      "Preparing your data",
      "Split examples before fitting any transformation. Keep a test set separate so that your evaluation reflects unfamiliar data. For 100 rows, try reserving 20 for testing.",
      "How many rows remain for training?",
      "80",
      "20",
    ],
    [
      "Linear regression",
      "Predict a continuous value with a straight line. In **rent = 400 + 2 × area**, the intercept is 400 and each additional square foot adds 2. For 500 square feet the prediction is 1,400.",
      "What is the prediction at 600 square feet?",
      "1600",
      "1200",
    ],
    [
      "Classification",
      "Classification predicts categories. A spam detector might flag emails with scores of 0.8 or higher. Raising that threshold usually flags fewer messages.",
      "Which email passes the threshold?",
      "0.9",
      "0.7",
    ],
    [
      "Evaluating predictions",
      "Mean absolute error averages the magnitudes of mistakes. Predictions off by −2 and +4 have absolute errors of 2 and 4.",
      "What is the mean absolute error?",
      "3",
      "1",
    ],
  ],
  [
    "Python Essentials",
    "Beginner",
    [
      "Variables",
      "Assign a value with `x = 3`. Multiplication uses * and addition uses +. Python evaluates multiplication first.",
      "What is x + 2 * 4?",
      "11",
      "20",
    ],
    [
      "Lists",
      "Lists store ordered values. In `items = [4, 7, 9]`, the first element is at index zero.",
      "What is items[1]?",
      "7",
      "4",
    ],
    [
      "Functions",
      "A function can return a computed result. Try defining a function with this code.\n\n    def double(n):\n        return 2 * n",
      "What does double(6) return?",
      "12",
      "6",
    ],
  ],
  [
    "Design Systems",
    "Intermediate",
    [
      "Design tokens",
      "Give repeated design decisions names. A semantic token such as text-muted describes a role and can map to different colors across themes.",
      "Which name describes intent?",
      "text-muted",
      "gray-400",
    ],
    [
      "Components",
      "A reusable button should define its pressed, focus and disabled states. Visible focus helps keyboard users track their position.",
      "Which state indicates keyboard position?",
      "Focus",
      "Disabled",
    ],
    [
      "Documentation",
      "Document when to use each variant. For example, reserve primary buttons for the main action on a page.",
      "Which action should be primary on a signup form?",
      "Create account",
      "Cancel",
    ],
  ],
  [
    "Digital Photography",
    "Beginner",
    [
      "Aperture",
      "A lower f-number opens the lens wider, admitting more light and reducing depth of field. Use it for a portrait with a soft background.",
      "Which gives a wider opening?",
      "f/2",
      "f/8",
    ],
    [
      "Shutter speed",
      "A faster shutter captures a shorter slice of time and freezes movement. Try photographing a cyclist at two speeds.",
      "Which freezes motion better?",
      "1/1000 s",
      "1/30 s",
    ],
    [
      "ISO",
      "Higher ISO brightens the recorded image but can reveal more noise. In bright light use a low setting when possible.",
      "Which is usually cleaner?",
      "ISO 100",
      "ISO 3200",
    ],
  ],
];
export const demo = samples.map(([title, level, ...lessons], i) => ({
  id: String(i),
  progress:
    i === 0
      ? { 0: { done: true }, 1: { done: true } }
      : i === 1
        ? { 0: { done: true } }
        : {},
  content: {
    title,
    level,
    days: 7,
    videos: true,
    modules: lessons.map(([name, content, question, a, b], j) => ({
      title: name,
      content:
        content +
        "\n\n**Practice** · Explain this idea in your own words and try a different example.",
      query: title + " " + name,
      quiz: [
        {
          question,
          options: j % 2 ? [a, b] : [b, a],
          correct: j % 2 ? 0 : 1,
          explanation: content,
        },
      ],
    })),
  },
}));
