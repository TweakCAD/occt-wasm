# @tweakcad/occt-wasm

TweakCAD's build of [occt-wasm](https://github.com/andymai/occt-wasm), made from
the `tweakcad` branch of [TweakCAD/occt-wasm](https://github.com/TweakCAD/occt-wasm).
Version `<upstream>-tweakcad.<n>` is upstream release `<upstream>` plus the commits
on that branch; the API is upstream's. To keep `import ... from 'occt-wasm'`:

```bash
npm install occt-wasm@npm:@tweakcad/occt-wasm
```

This version carries these patches on upstream 5.26.0:

- **OCCT**, on the `tweakcad` branch of
  [TweakCAD/OCCT](https://github.com/TweakCAD/OCCT), which is
  [andymai/OCCT](https://github.com/andymai/OCCT) `a9620f6` plus:
  - Offset edges count as tangent only within the offset's own angle. OCCT's offset
    took two curved faces as tangent when they met within a fixed 0.1 rad
    (5.7 degrees), whatever the offset distance, and never intersected them; a shell
    with sharp (Intersection) joins then came out invalid where faces meet at a few
    degrees. Faces tangent somewhere along their edge (a loft's seams between
    rounded corners and a circle) keep the 0.1 rad.
  - An offset that turns a face inside out (a distance larger than the face's
    radius) is refused with `BRepOffset_FaceOffsetReversed`, with either join,
    instead of returning a solid whose wall is turned inside out.
  - NurbsConvert keeps a seam's own pcurves when they fit the converted surface
    better than projected ones, so converting an offset of a BSpline surface no
    longer gives an invalid face.
  - A plane holding an edge of a twisted (ruled) face also cuts the ruling through
    that edge; the intersection kept only the edge, and a twisted loft joined with
    a block standing on its first section came out empty or lost the loft.
  - Shells and offsets of a turned shape whose profile meets the axis at an angle (a
    pointed or dimpled tip) no longer throw, into or out of the body.
  - Right corners of a sweep are cut where the parts meet. A pipe with right corners
    came out invalid where the path turned sharply at an arc; each part is now
    extended straight past the corner and cut through the curve where the extended
    parts meet.
  - A fillet or chamfer contour through an edge of more than two faces (two fused
    bodies touching along a line) is refused at once; on one rim of such a join the
    fillet never returned.
  - Backports of open OCCT pull requests, each listed in that branch's `TWEAKCAD.md`:
    fillet ends on a face tangent to the support or where a support seam ends, fillet
    end intersections, fillets to cylinders, edges extended past both vertices by
    fillet ends, and fillet sections around a single vertex; boolean sections at a
    shared tangent vertex and seam vertices lost in intersections; circular wire
    offsets; shells that leave the body in several pieces; and refusals in place of
    crashes and hangs in plate surfaces, trimmed surfaces with non-finite bounds,
    wire exploration, solid checks, seam splitting and same-parameter fitting.
- **Facade:** volumes and areas of a freeform face whose BSpline form OCCT finds
  invalid are integrated on the face itself, in pieces, instead of on that BSpline
  form; `offsetFaces` names the inside-out refusal; `containsPoints` classifies
  many points against a solid with one classifier; a fillet or chamfer names the
  edge OCCT refuses as it adds it, as it names those of a contour that fails;
  `filletConcave` stands its circle square to the path where the chain starts.
- **TypeScript:** `surfaceCurvature` reads the facade's values in the order it
  returns them; it gave the mean curvature as `min` and the Gaussian curvature as
  `max`.

`SOURCE.txt` names TweakCAD/occt-wasm, where the release tag `v<version>` is, and
the OCCT repository and commit this build uses.

The rest of this file is upstream's README.

---

