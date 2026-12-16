# nlhe.poker

**DEV · No-limit Texas hold’em prototype** · [CommonWorks registry](https://github.com/jonesydotexe/commonworks/blob/dev/manifest.toml)

## Getting started

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local preview](http://127.0.0.1:8000/). See the [manual](nlhe_poker_manual.pdf) for play instructions.

## Verification

Run `node tests/analytics.js` for a focused check of hand summaries. This covers one module. The [test directory](tests/) contains additional checks.

To regenerate the standalone HTML, run `python3 build.py` in a clean checkout. The [build script](build.py) writes generated files. Review `git diff` before committing.

Keep changes on `dev`. Merging into `main` requires explicit approval.

## Licence

No repository licence file was found in this revision. Reuse terms remain unresolved.
