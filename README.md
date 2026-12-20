# digital-system-l-arning

## Tests

Requires Node.js 22+ (no npm packages needed).

```bash
# Unit tests: Counter Studio simulator + canvas model (all challenges, diagnosis, wiring rules)
node --test tests/*.test.mjs

# End-to-end test of the Counter Studio page in headless Edge/Chrome
# (real mouse, touch and keyboard input; starts its own static server)
node tests/e2e/counter-studio.e2e.mjs
# Options: BROWSER=<path to msedge/chrome>  HEADFUL=1
```
