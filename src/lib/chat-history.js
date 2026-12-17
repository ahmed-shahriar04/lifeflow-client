export function chatHistory(messages, question) {
  const history = [];
  let remaining = 4500 - question.length;
  for (const entry of messages.slice(-6).reverse()) {
    const text = entry.text.slice(0, 1000).trim();
    if (text.length > remaining) break;
    history.unshift({ role: entry.role, text });
    remaining -= text.length;
  }
  return history;
}
