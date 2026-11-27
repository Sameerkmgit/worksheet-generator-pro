import { getTopicContentBank } from "./topicContent";

export interface WorksheetQualityInput {
  id: string | number;
  title?: string | null;
  grade: string | number;
  subject: string;
  topic?: string | null;
  questions?: unknown;
  skills?: unknown;
  usage?: string | null;
  faq?: unknown;
}

export function extractWorksheetQuestions(raw: unknown): string[] {
  if (!raw) return [];
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    let text = "";
    if (typeof item === "string") text = item;
    else if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>;
      text = String(obj.question ?? obj.text ?? obj.prompt ?? "");
    }
    text = text.replace(/\s+/g, " ").trim();
    return text.length >= 8 && text.length <= 300 ? [text] : [];
  });
}

export function getWorksheetQuality(input: WorksheetQualityInput) {
  const sampleQuestions = extractWorksheetQuestions(input.questions);
  const topicFromTitle = input.title?.split("-")[0]?.replace(/\([^)]*\)/g, "").trim() || input.subject;
  const topic = input.topic || topicFromTitle;
  const topicBank = getTopicContentBank(input.grade, input.subject, topic);
  const hasStoredEditorialContent = Boolean(
    input.usage?.trim() &&
    Array.isArray(input.skills) && input.skills.length > 0 &&
    Array.isArray(input.faq) && input.faq.length > 0
  );
  const reasons: string[] = [];

  if (sampleQuestions.length === 0) reasons.push("No usable question extracted from the worksheet PDF");
  if (!topicBank && !hasStoredEditorialContent) reasons.push("Generic or missing topic-specific guidance");

  return {
    indexable: reasons.length === 0,
    reasons,
    sampleQuestions,
    hasTopicSpecificContent: Boolean(topicBank || hasStoredEditorialContent),
    topic,
  };
}
