# EstatePilot v0.3 — design refinement

31 December 2026

## Design intent

The previous green dashboard used prominent banners, multiple floating cards and repeated filled badges. For a solicitor reviewing a document-heavy file, this treatment consumes space and competes with the evidence. The revised design is a document-first web workspace with a neutral, restrained appearance and one blue interaction accent.

This is an original web interface, not a clone of macOS, a native application or an Apple-endorsed product. The public [Apple Design Skill](https://github.com/NutshellEngineering/apple-design-skill) and Apple Human Interface Guidelines were consulted for principles rather than assets:

- [Designing for macOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos)
- [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Color](https://developer.apple.com/design/human-interface-guidelines/color), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Split views](https://developer.apple.com/design/human-interface-guidelines/split-views), [Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars), [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)
- [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars), [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields), [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)

## Changes

- Thin pane dividers separate practice navigation, matter selection and workspace. Persistent selection uses a tinted row and an accessible current-state indicator.
- Native platform font stack, restrained text weights, tabular financial figures, readable labels and consistent local spacing. No external font dependencies, decorative stock photography, or gradients.
- Compact review summary, integrated metrics, and editorial-style intake and review columns. Inline text and symbols indicate finding severity without depending on colour alone.
- Semantic matter-register table with visible headers, filters, keyboard-operable row actions and a compact presentation retaining the first outstanding finding. The matter list scrolls its active selection into view at compact widths.
- Consistent forms, tabs, checklists, draft documents, record separators, scoped dialogs, charts, links and action buttons across all five workflows. Touch-sized main controls and reduced-motion preference supported.
- Default estate, fictional scenarios, deterministic rules, approvals, evidence, exports and license unchanged. No new server services or real data.

## Verification

See [TEST-RESULTS.md](TEST-RESULTS.md) for the measured results. Screens inspected manually in Chromium: default probate overview, practice register, LPA overview and signing checks, evidence inspector and compact viewport. Browser automation covers selected axe checks, keyboard operations, and document overflow at 320, 390, 768, 1024 and 1440 CSS pixels. This does not constitute a formal accessibility audit, practitioner usability study or legal validation.
