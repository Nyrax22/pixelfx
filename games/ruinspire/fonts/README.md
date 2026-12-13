# Fonts

`Galmuri11.woff2` and `Galmuri11-Bold.woff2` are subsets of **Galmuri** 2.40.3 by Lee Minseo,
under the SIL Open Font License 1.1 (see `OFL.md`). They hold the 2,350 everyday Hangul
syllables of KS X 1001, ASCII, and every other character the game's own text uses.
`build.mjs` inlines them into `dist/index.html`, so the game needs no font from the network.

To rebuild them after the game gains new text (needs Python with `fonttools` and `brotli`,
and the `galmuri` npm package's `dist/*.ttf`):

```sh
python fonts/chars.py .            # writes chars.txt
for w in Galmuri11 Galmuri11-Bold; do
  pyftsubset path/to/galmuri/dist/$w.ttf --text-file=chars.txt --flavor=woff2 \
    --layout-features='*' --no-hinting --desubroutinize --output-file=fonts/$w.woff2
done
```
