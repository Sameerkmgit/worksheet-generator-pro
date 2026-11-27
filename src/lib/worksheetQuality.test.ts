import { getWorksheetQuality } from "./worksheetQuality";

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const indexable = getWorksheetQuality({
  id: "1",
  title: "Digital Safety - Grade 1 Computer Science Worksheet 1 - Free Printable",
  grade: "1",
  subject: "computer science",
  topic: "Digital Safety",
  questions: ["What should you do if a message asks for your home address?"],
});
assert(indexable.indexable, "A real question and topic-specific guidance should stay indexable");

const missingQuestion = getWorksheetQuality({
  id: "666",
  title: "Phonics - Grade 2 English Worksheet 6 - Free Printable",
  grade: "2",
  subject: "english",
  topic: "Phonics",
  questions: [],
});
assert(!missingQuestion.indexable, "A worksheet without an extracted PDF question should be noindexed");
assert(missingQuestion.reasons.includes("No usable question extracted from the worksheet PDF"), "The missing-question reason should be reported");

const genericGuidance = getWorksheetQuality({
  id: "999",
  title: "Unknown Topic - Grade 5 Math Worksheet 1 - Free Printable",
  grade: "5",
  subject: "math",
  topic: "Unwritten Topic",
  questions: ["Calculate 24 divided by 6 and explain your answer."],
});
assert(!genericGuidance.indexable, "A worksheet with generic topic guidance should be noindexed");
assert(genericGuidance.reasons.includes("Generic or missing topic-specific guidance"), "The generic-guidance reason should be reported");

console.log("Worksheet quality rules: 3 tests passed");
