export type ConversationHistoryMessage = { role: string; content: string };

/** Keep the newest complete messages, then restore chronological order for the model. */
export function recentConversationHistory(
  messagesNewestFirst: readonly ConversationHistoryMessage[],
  max = 12_000,
  olderMessagesExist = false,
): string {
  const lines = messagesNewestFirst.map(
    (m) => `${m.role === "assistant" ? "Earlier reply" : "Earlier question"}: ${m.content}`,
  );
  const note = "[Older conversation history omitted]\n\n";
  const pack = (limit: number) => {
    const selected: string[] = [];
    let used = 0;
    let partial = false;
    for (const line of lines) {
      const separator = selected.length ? 2 : 0;
      if (used + separator + line.length <= limit) {
        selected.unshift(line);
        used += separator + line.length;
        continue;
      }
      if (!selected.length && limit > 0) {
        selected.push(line.slice(-limit));
        partial = true;
      }
      break;
    }
    return { text: selected.join("\n\n"), omitted: partial || selected.length < lines.length };
  };
  const initial = pack(max);
  if (!initial.omitted && !olderMessagesExist) return initial.text;
  if (max <= note.length) return lines[0]?.slice(-max) ?? "";
  return note + pack(max - note.length).text;
}
