
export function isWord(word) {
  return /^[a-z0-9]+$/i.test(word);
}

export function wordCount(text) {
  return text.trim()
    ? text.trim().split(/\s+/).length
    : 0;
}

function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSentences(text) {
  return text
    .split(/[.!?]+/)
    .map(sentence => normalize(sentence))
    .filter(sentence => sentence.length > 0);
}

export function analyse(original, compared) {
  const words1 = new Set(normalize(original).split(" ").filter(Boolean));
  const words2 = new Set(normalize(compared).split(" ").filter(Boolean));

  const commonWords = [...words1].filter(word =>
    words2.has(word)
  );

  const allWords = new Set([...words1, ...words2]);

  const similarity = allWords.size
    ? (commonWords.length / allWords.size) * 100
    : 0;

  const sentences1 = getSentences(original);
  const sentences2 = getSentences(compared);

  const matchingSentences = sentences2.filter(sentence =>
    sentences1.includes(sentence)
  );

  return {
    similarity: Number(similarity.toFixed(2)),
    matchingWords: commonWords,
    matchingSentences,
    originalWordCount: wordCount(original),
    comparedWordCount: wordCount(compared)
  };
}

export function buildReportText(original, compared, result) {
  return `
PLAGIARISM DETECTION SYSTEM
===========================

Original Document Words: ${result.originalWordCount}
Compared Document Words: ${result.comparedWordCount}

Similarity Percentage: ${result.similarity}%

Matching Words:
${result.matchingWords.join(", ")}

Matching Sentences:
${result.matchingSentences.join("\n")}

Note:
This report measures text similarity.
It does not independently prove plagiarism.
`;
}
