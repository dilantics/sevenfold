# Sevenfold

A turn-based pixel strategy game. Lead a people from the Stone age to the Future: forage, mine, capture settlements, build cities, research, and fight on a grid. 98 units, four commanders, maps up to 100 by 100 squares, and two modes: Conquest (take the rival capitals) and Points.

Play: https://dilantics.github.io/sevenfold/

## Files

- `src/`: the game. `engine.js` is rules and computer rivals, `art.js` draws the sprites, `ui.js` is the interface, `head.html` is the page and styles.
- `index.html`: the built game in one file. Edit `src/`, not this.
- `tests/game.test.mjs`: computer rivals play full matches against each other.
- `.github/workflows/deploy.yml`: every push to `main` builds and tests the game, then updates GitHub Pages if the tests pass.

## Build and test

Needs Node 22 or newer. There is nothing to install.

```
npm test
```

## Playing with others

This copy supports computer rivals and several players on one device. Online matches only work in the claude.ai version. Saves stay in the browser they were made in.
