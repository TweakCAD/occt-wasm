/**
 * A fillet or chamfer on a rim edge that ends where two fused bodies touch along a line. The line
 * is an edge of four faces; OCCT cannot follow a contour through it and refuses the rim edge as
 * it is added, naming it as the faulty edge.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

let kernel: any;

beforeAll(async () => {
    const jsPath = resolve(__dirname, "../dist/occt-wasm.js");
    const wasmPath = resolve(__dirname, "../dist/occt-wasm.wasm");
    const createModule = (await import(jsPath)).default;
    const Module = await createModule({
        locateFile: (p: string) => (p.endsWith(".wasm") ? wasmPath : p),
    });
    const mod = await import(resolve(__dirname, "../ts/src/index.ts"));
    kernel = new (mod.OcctKernel as any)(Module);
}, 30_000);

afterEach(() => kernel.releaseAll());
afterAll(() => kernel[Symbol.dispose]());

/** A floor and a tube whose outside touches the floor's top along a line, fused. */
const floorAndTube = () => {
    const floor = kernel.translate(kernel.makeBox(135, 4, 40), 0, 0, -20);
    const outer = kernel.translate(kernel.makeCylinder(15, 40), 105, 19, -20);
    const inner = kernel.translate(kernel.makeCylinder(11, 40), 105, 19, -20);
    return kernel.fuse(floor, kernel.cut(outer, inner));
};

/** The rim edges at the tube's top: the two outer arcs (shorter first) and the inner circle. */
const rims = (shape: number) => {
    const top = kernel.getSubShapes(shape, "edge").filter((e: number) => {
        const b = kernel.getBoundingBox(e);
        return Math.abs(b.zmin - 20) < 1e-6 && Math.abs(b.zmax - 20) < 1e-6 && b.xmin > 89 && b.xmax < 121;
    });
    const outer = top
        .filter((e: number) => {
            const b = kernel.getBoundingBox(e);
            return b.ymin < 7.9 || b.xmax - b.xmin > 25;
        })
        .sort((a: number, b: number) => kernel.getLength(a) - kernel.getLength(b));
    const inner = top.filter((e: number) => !outer.includes(e));
    return { outer, inner };
};

describe("a rim edge ending where two bodies touch along a line", () => {
    it.each([
        ["fillet", (s: number, e: number) => kernel.filletWithHistory(s, [e], 1, [], 1000)],
        ["chamfer", (s: number, e: number) => kernel.chamferWithHistory(s, [e], 1, [], 1000)],
    ])("is refused by %s, naming the edge, on either arc", (_op, call) => {
        const shape = floorAndTube();
        const { outer } = rims(shape);
        expect(outer).toHaveLength(2);
        for (const arc of outer) {
            let error: any;
            try {
                call(shape, arc);
            } catch (e) {
                error = e;
            }
            expect(error?.message).toMatch(/only 2 faces/);
            expect(error.faultyEdges).toEqual([arc]);
        }
    });

    it("leaves the inner rim, away from the floor, to be filleted", () => {
        const shape = floorAndTube();
        const { inner } = rims(shape);
        expect(inner).toHaveLength(1);
        const { result } = kernel.filletWithHistory(shape, inner, 1, [], 1000);
        expect(kernel.isValid(result)).toBe(true);
    });
});
