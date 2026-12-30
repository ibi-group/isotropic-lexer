# isotropic-lexer Changelog

## 0.1.2 - 2026-12-29

### Changed

- Fixed the license link in the README. It pointed to a file that doesn't exist.
- Recommends `node ^26.15.1` / `npm ^11.21.3`.

### Internal

- `fs-extra` bumped to `~11.4.1`. It's only used by the tests.
- The `lint` script includes `package.json`.

No runtime behavior changed in this release.

## 0.1.1 - 2026-08-23

### Changed

- Recommends `node ^26.7.0` / `npm ^11.19.0`.
- `repository` now uses npm's preferred object form with explicit `type` and `url` properties rather than the `github:` shorthand. This is package metadata only.

### Internal

- `fs-extra` dev dependency bumped to `~11.4.0`.

No runtime behavior changed in this release.

## 0.1.0 - 2026-07-15

Initial release. Split a string on a set of known substrings, tracking position as it goes.

### What it does

Given a lexicon of strings to recognize, produces a token for each match and a token for each run of text between matches, so the input is fully accounted for with nothing silently dropped.

### Features

- **Longest match wins** when several lexemes could match at the same position. Empty and duplicate lexicon entries are ignored.
- **Position tracking.** Every token carries `index` (absolute offset), `lineIndex`, `columnIndex`, and the matched `lexeme`.
- **Synchronous or streaming.** `lex()` returns a generator for immediate results. `getTransformStream()` returns a web `TransformStream` from string chunks to tokens for large or chunked input.
- **Safe chunk boundaries.** With `complete: false`, a trailing run that might be the start of a longer lexeme is withheld and reported as `remainder` in the generator's return value, together with the `index`, `lineBeginIndex`, and `lineIndex` needed to resume. Streaming a string in pieces therefore yields the same tokens as lexing it whole.
- **Configurable line endings.** `lineEnding` may be a single character, a multi-character sequence such as `'\r\n'`, or an empty string to disable line counting entirely.
- **Compiled once.** The lexicon and line ending are fixed per instance and the matcher is built once, then shared by every call.
- Ships as native ES modules. There is no CommonJS entry point.
- Recommends `node ^26.5.0` / `npm ^11.17.0`.

### Dependencies

`isotropic-later`, `isotropic-make`.
