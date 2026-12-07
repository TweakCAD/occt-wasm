/**
 * containsPoints: many points against one solid with one classifier, each
 * answered exactly as containsPoint answers it, the boundary within the
 * tolerance included.
 */
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let kernel: any;

beforeAll(async () => {
    const jsPath = resolve(__dirname, "../dist/occt-wasm.js");
    const wasmPath = resolve(__dirname, "../dist/occt-wasm.wasm");
    const createModule = (await import(jsPath)).default;
    const Module = await createModule({
        locateFile: (p: string) => (p.endsWith(".wasm") ? wasmPath : p),
    });
    const mod = await import(resolve(__dirname, "../ts/src/index.ts"));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    kernel = new (mod.OcctKernel as any)(Module);
}, 30_000);

afterEach(() => kernel.releaseAll());
afterAll(() => kernel[Symbol.dispose]());

/** A 40 × 30 × 20 box hollowed to 2 mm walls, open at the top, with a bore through its front wall. */
function hollow(): number {
    const box = kernel.makeBox(40, 30, 20);
    const top = kernel.getSubShapes(box, "face").find((f: number) => kernel.getSurfaceCenterOfMass(f).z > 19.9);
    const shelled = kernel.shell(box, [top], 2, 1e-3);
    const axis = { point: { x: 0, y: 0, z: 0 }, direction: { x: 1, y: 0, z: 0 } };
    const bore = kernel.translate(kernel.rotate(kernel.makeCylinder(5, 10), axis, -Math.PI / 2), 20, -5, 10);
    return kernel.cut(shelled, bore);
}

/** A grid over the box from (-1, -1, -1) to (41, 31, 21), with points on and just off its walls. */
function points(): { x: number; y: number; z: number }[] {
    const out: { x: number; y: number; z: number }[] = [];
    const xs = [-1, 0, 1, 2, 2 + 5e-8, 2 - 5e-8, 3, 10, 20, 38, 40, 40 + 5e-8, 41];
    const ys = [-1, 0, 1, 2, 2.5, 15, 28, 30 - 5e-8, 30, 31];
    const zs = [-1, 0, 1, 2, 5, 10, 18, 20, 21];
    for (const z of zs) for (const y of ys) for (const x of xs) out.push({ x, y, z });
    return out;
}

describe("containsPoints", () => {
    it("answers every point as containsPoint does, inside, outside, in the hollow and on the boundary", () => {
        for (const shape of [hollow(), kernel.makeSphere(15), kernel.makeBox(40, 30, 20)]) {
            const all = points();
            const one = all.map((p) => kernel.containsPoint(shape, p));
            expect(kernel.containsPoints(shape, all)).toEqual(one);
            for (const tolerance of [1e-3, 0.5]) {
                expect(kernel.containsPoints(shape, all, tolerance)).toEqual(
                    all.map((p) => kernel.containsPoint(shape, p, tolerance)),
                );
            }
            // The answers are not all alike: the grid meets the inside, the outside and the boundary.
            expect(new Set(one).size).toBe(2);
        }
    });

    it("takes a point on a face, an edge and a corner as inside", () => {
        const box = kernel.makeBox(10, 10, 10);
        const onBoundary = [
            { x: 10, y: 5, z: 5 },
            { x: 10, y: 10, z: 5 },
            { x: 10, y: 10, z: 10 },
            { x: 10 + 5e-8, y: 5, z: 5 },
        ];
        expect(kernel.containsPoints(box, onBoundary)).toEqual([true, true, true, true]);
        expect(kernel.containsPoints(box, [{ x: 10.01, y: 5, z: 5 }])).toEqual([false]);
    });

    it("answers no points with none", () => {
        expect(kernel.containsPoints(kernel.makeBox(1, 1, 1), [])).toEqual([]);
    });
});
