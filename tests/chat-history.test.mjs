import assert from "node:assert/strict";
import test from "node:test";
import { chatHistory } from "../src/lib/chat-history.js";

test("chat context only includes recent message roles and text", () => {
  const messages = Array.from({ length: 8 }, (_, index) => ({
    role: index % 2 ? "assistant" : "user", text: String(index), email: "private@example.test",
  }));
  assert.deepEqual(chatHistory(messages, "Question"), messages.slice(-6).map(({ role, text }) => ({ role, text })));
});

test("chat context trims individual messages and respects the total input budget", () => {
  const messages = Array.from({ length: 6 }, () => ({ role: "assistant", text: "x".repeat(2000) }));
  const history = chatHistory(messages, "q".repeat(1000));
  assert.equal(history.length, 3);
  assert.ok(history.every(({ text }) => text.length === 1000));
});
