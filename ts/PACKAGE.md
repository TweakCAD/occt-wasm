# @tweakcad/occt-wasm

TweakCAD's build of [occt-wasm](https://github.com/andymai/occt-wasm), made from
the `tweakcad` branch of [TweakCAD/occt-wasm](https://github.com/TweakCAD/occt-wasm).
Version `<upstream>-tweakcad.<n>` is upstream release `<upstream>` plus the commits
on that branch; the API is upstream's. To keep `import ... from 'occt-wasm'`:

```bash
npm install occt-wasm@npm:@tweakcad/occt-wasm
```

This version has no patches of its own: its C++ facade, TypeScript and OCCT commit
are upstream's. `SOURCE.txt` names upstream's repository; the release tag
`v<version>` is on TweakCAD/occt-wasm.

The rest of this file is upstream's README.

---

