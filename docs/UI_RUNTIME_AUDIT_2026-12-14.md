# UI runtime audit — 2026-12-14

## Source-level result

The calls inbox now has functional local filtering rather than inert controls: outcome/state filters, free-text search across caller/phone/agent/outcome/tag, a quality threshold, tag selection, match counts, and an explicit empty state all operate on the committed synthetic call records.

## Evidence boundary

- The change is source-level and was checked with `git diff --check`.
- The current checkout does not provide usable Next/TypeScript/Playwright executables, so no browser screenshot, build, typecheck, or numeric UI score is claimed from this audit.
- The calls data remains synthetic local demo data. It is not live telephony, carrier traffic, ASR, TTS, CRM, or external-provider evidence.
- Existing runtime journals, screenshots, and cache artifacts were preserved and not used as a substitute for browser verification.

## Next gate

Restore the declared frontend dependency tree, run typecheck/lint/build, then inspect the calls filters at desktop and 390px widths with the existing Playwright capture path.
