/**
 * Compresses a world's raw Blender output into public/3d/worlds/<name>.
 *   node tools/worlds/pack.mjs <raw folder> <name>
 * GLBs: welded, quantised and meshopt-compressed with gltf-transform (run through
 * npx, never a project dependency). Textures are packed by pack_tex.py.
 */
import { execSync } from "node:child_process";
import { mkdirSync, readdirSync, statSync } from "node:fs";
const [raw, name] = process.argv.slice(2);
const out = `public/3d/worlds/${name}`;
mkdirSync(out, { recursive: true });
for (const f of readdirSync(raw).filter((x) => x.endsWith(".glb"))) {
  execSync(`npx --yes @gltf-transform/cli@4 meshopt "${raw}/${f}" "${out}/${f}" --level high --quantize-texcoord 14`, { stdio: "ignore" });
  console.log(f, Math.round(statSync(`${raw}/${f}`).size / 1024), "KB ->", Math.round(statSync(`${out}/${f}`).size / 1024), "KB");
}
