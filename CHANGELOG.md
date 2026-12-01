# Changelog

## Unreleased

* Commands view: only shell code blocks (`bash`, `sh`, `zsh`, PowerShell, …) and explicit `$` lines
  are listed. JavaScript, JSON, YAML, directory trees and other fenced blocks are ignored, so pasting a
  Markdown document into a note no longer adds unrelated lines to the view. Unlabelled fences only
  contribute lines with an explicit prompt, and longer/nested fences are matched correctly.

## 1.0.6

* Sanitizer: keep safe `language-*`/`lang-*` classes on `<pre>`/`<code>` so imported
  TypeScript (and other languages) retains its syntax hint; every other class is
  still stripped and `<script type="text/typescript">` blocks are removed.
  Added a test for TypeScript code in HTML imports (211 tests total).

## 1.0.5

* Security: untrusted ENML/HTML from `.enex` imports is now sanitized with
  `sanitize-html` 2.18.2 before it is converted to Markdown. Scripts, styles,
  iframes/objects/embeds, SVG/MathML, event-handler attributes and
  `javascript:`/`data:`/protocol-relative URLs are removed; safe formatting,
  links, images and ENML checkboxes survive.
* Tests: five sanitization tests added (210 total) covering the sanitizer
  directly, safe-content preservation, malicious Markdown conversion and an
  end-to-end dirty `.enex` import.

## 1.0.4

* Tooling refresh to current safe releases: TypeScript 7.0.2, Vitest 5.1.2 (Vite 8),
  `@vscode/test-electron` 3.1.0, `@types/node` 22.20.7, yaml 2.9.1.
* `@types/vscode` is intentionally pinned to **1.90.0** (the `engines.vscode` minimum) and
  `@types/node` to the 22.x line (the supported/CI Node runtime); the newest 1.146/26.x typings
  would allow APIs that older VS Code/Node versions cannot run.
* esbuild 0.28.2, `@vscode/vsce` 4.1.1 and the minimatch 11.0.9 override remain; `npm audit` is clean.
* Dev tooling now requires Node >=22.12 (Vitest 5 / test-electron 3); the extension itself still
  supports VS Code ^1.90.0.

## 1.0.3

* Security (dev tooling): Vitest upgraded from 2.1.9 to 4.1.12, fixing
  GHSA-5xrq-8626-4rwp (“When Vitest UI server is listening, arbitrary file can be read and executed”)
  and the related `@vitest/mocker` advisories; Vite is 8.x and esbuild 0.28.2.
* Security (packaging): the VSIX no longer includes the repository's `.notes/` folder or companion
  archives; a fixed `minimatch` is pinned via an npm override. `npm audit` reports 0 vulnerabilities.

## 1.0.2

* Tasks view: a task row now shows only its checkbox (the extra circle/check icon before the label is gone).

## 1.0.1

* Notes view: Shared and Private are always the two roots (grouping happens inside each scope); the
  header toolbar is New, Search, Filter, Sort by, Group by plus one "…" menu with filters, note
  creation, workspace actions and import/export in that order.
* Notes header actions stay visible (`workbench.view.alwaysShowHeaderActions` default) instead of
  appearing on hover.
* New AI and Commands views (prompt/follow-up notes and AI actions; runnable terminal commands found in
  notes).
* Note context menu: Open, Rename, Edit Tags, Set Color, Pin, Move to Private/Shared, Archive, Copy Link,
  Copy Path, Reveal, Save as Template, Update Code Links, Create Issue, Link an Issue, Send to Joplin,
  Delete.
* Filter by Title; the New Note flow always asks Shared or Private (the setting only preselects one).

## 1.0.0

First stable release of Folium Notes for VS Code, following the 0.1.0 pre-release.

* Notes view with shared/private scopes, grouping (scope, nested tags, dates, colors), sorting, filters,
  filter summary, drag & drop, multi-select, archive and a per-project trash with restore.
* Note format: ULID ids, local ISO timestamps, tags, colors, archive, sensitive/encrypted flags, code
  links, branch, prompt/follow-up metadata, unknown field preservation and byte-preserving field edits.
* Project keys from git remotes (SCP/ssh/https, Azure DevOps, monorepos, local fallback with hashed path)
  and Windows-safe folder names.
* File names from `{date}-{slug}` (also `{time}`, `{id}`), accented/Turkish slugs, Windows device names
  and collision suffixes.
* Search with title/tag/body weights, prefix and typo tolerance, `#tag` filters, snippets, recent notes
  and create-from-query.
* Tags view with parent counts, filter toggling, rename/remove everywhere (children and inline tags).
* Templates: eleven built-ins (including Terminal Prompts), team/personal folders with precedence, placeholders (including questions and
  prompt context), diagnostics, completion, hover, preview, create/save/manage/copy/customize.
* Code links with exact/moved/moved-first/fuzzy/lost resolution, range growth via `endText`, CodeLens,
  gutter dots, hover, new-note-from-selection, link selection, re-capture and “notes for file”.
* Wiki links with resolution by title/file name/path/id, completion, navigation, diagnostics, backlinks
  and rename updates.
* Tasks view grouped by note or due date, due/overdue status bar item, `[x]` writes and ✓ editor marks.
* Related view (links in/out, code link status, issues, notes for a file, branch note).
* Branch notes with none/notify/open/create modes and ignored branches.
* Encryption: AES-256-GCM, portable key backup, `folium-secure:` virtual filesystem, sensitive-note
  guarantees.
* AI: prompt notes and follow-ups, target dispatch (Copilot/Cline/Roo/Kilo/clipboard/custom), Copilot
  prompt files, clipboard capture, `#followUp` language model tool, stdio MCP server, AI inbox with atomic
  claiming.
* Import (Markdown/Obsidian, Joplin, Evernote), export (Obsidian/Joplin), Joplin sync, GitHub/GitLab/Jira
  issues, private-note backups.
* Remote-window notices, getting-started walkthrough, status bar, keyboard shortcuts and 40+ settings.
* Documentation: a full [USER_GUIDE.md](USER_GUIDE.md) (generated command/settings reference) and a
  step-by-step [marketplace publishing guide](docs/PUBLISHING.md) with trusted-publishing (OIDC) CI.
* Tags view checkboxes toggle the tag filter.
* Every contributed command title now starts with `Folium:` so the Command Palette/quick access lists them
  together (the category field was dropped to avoid a duplicated prefix).
* Done tasks render `[✓]` in the editor by replacing the `x` inside the brackets instead of adding a
  trailing ✓; the file format still stores `[x]`.
* New **Terminal Prompts** built-in template and **Send Line to Terminal** command (current note line or a
  selection, with Markdown markers and `$` prompts stripped), covered by unit tests and an extension-host
  integration test against a real terminal.
* Real VS Code screenshots in `USER_GUIDE.md`, `README.md` and `MARKETPLACE.md`, captured with
  `scripts/capture-screenshots.mjs` against an isolated profile.
* Manifest contributions pass the current VS Code extension schema: every view has an icon and walkthrough
  media no longer uses the unsupported `alt` property; the codebase has no unused imports or locals.
* Incremental store refresh (stat-based reuse) and per-note task/tag caches: a 5,000-note refresh dropped
  from ~1.3 s to ~150 ms (164 ms in the VS Code extension host).
* 180+ unit tests (including a Windows path simulation and a 5,000-note performance test), extension-host
  integration tests with a restart phase, and generated `spec/` fixtures that CI keeps fresh.
