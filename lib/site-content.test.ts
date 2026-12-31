import { test } from "node:test";
import assert from "node:assert/strict";
import { agentGuides } from "./articles/coding-agents.ts";
import { FAQS, faqPageMarkdown, llmsTxt } from "./site-content.ts";

test("each coding agent has a unique guide linked from the FAQ and its Markdown copy", () => {
  const markdown = faqPageMarkdown("https://emuly.test/");
  const paths = new Set<string>();
  for (const { slug, article } of agentGuides) {
    assert.match(slug, /^[a-z0-9-]+$/);
    assert.ok(!paths.has(article.path), article.path);
    paths.add(article.path);
    assert.equal(FAQS.filter(f => f.article === article.path).length, 1);
    assert.ok(markdown.includes(`(https://emuly.test${article.path}.md)`));
  }
});

test("llms.txt explains the device sign-in before the doc links, for agents sent there by a 401", () => {
  const text = llmsTxt("https://emuly.test/", "https://emuly.test/skill", []);
  const docs = text.indexOf("## Docs");
  for (const part of ["`POST https://emuly.test/v1/agent/device`", "`POST https://emuly.test/v1/agent/device/token`",
    "`Authorization: Bearer <key>`", "https://emuly.test/device/start", "full `verification_uri_complete` link"]) {
    const at = text.indexOf(part);
    assert.ok(at > 0 && at < docs, `${part} comes before ## Docs`);
  }
  // llmstxt.org: no heading between the summary and the first file list.
  assert.doesNotMatch(text.slice(0, docs), /\n#{2,} /);
  assert.match(text, /- \[Agent sign-in and setup\]\(https:\/\/emuly\.test\/agent\.md\)/);
});
