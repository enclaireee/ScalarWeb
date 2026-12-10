/*
 * The Scalar ƒ as 3D liquid glass. Shared by the icon renderer (render.html) and mirrored in
 * src/components/brand/glass/geometry.ts for the live hero. The 2D path is the original ƒ mark in
 * 1024-unit icon space; z gives the stroke a slight twist so it reads as a sculpted object.
 */
import * as THREE from "three";

export const GLYPH_PATH =
  "M 642 322 C 618 272 554 274 536 334 C 520 388 504 590 488 688 C 474 752 416 758 384 712 M 432 472 L 598 472";

const P = (x, y, z = 0) => new THREE.Vector3(x - 512, 512 - y, z);

export function glyphCurve(depth = 30) {
  const path = new THREE.CurvePath();
  path.add(
    new THREE.CubicBezierCurve3(
      P(642, 322, -depth),
      P(618, 272, -depth * 0.9),
      P(554, 274, -depth * 0.3),
      P(536, 334, 0),
    ),
  );
  path.add(
    new THREE.CubicBezierCurve3(
      P(536, 334, 0),
      P(520, 388, 0),
      P(504, 590, 0),
      P(488, 688, depth * 0.2),
    ),
  );
  path.add(
    new THREE.CubicBezierCurve3(
      P(488, 688, depth * 0.2),
      P(474, 752, depth * 0.5),
      P(416, 758, depth * 0.9),
      P(384, 712, depth),
    ),
  );
  return path;
}

/** Four meshes: stem, its two round caps, and the crossbar capsule. */
export function glyphMeshes(materials, { radius = 33, depth = 30 } = {}) {
  const path = glyphCurve(depth);
  const group = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.TubeGeometry(path, 320, radius, 72, false), materials.stem);
  const cap = new THREE.SphereGeometry(radius, 72, 36);
  const top = new THREE.Mesh(cap, materials.top);
  top.position.copy(path.getPoint(0));
  const tail = new THREE.Mesh(cap, materials.tail);
  tail.position.copy(path.getPoint(1));
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(radius, 598 - 432, 36, 72), materials.bar);
  bar.rotation.z = Math.PI / 2;
  bar.position.copy(P(515, 472, 6));
  group.add(stem, top, tail, bar);
  return group;
}

/** A squircle with continuous-curvature corners, centred on the origin. */
export function squircleShape(size, radius) {
  const s = new THREE.Shape();
  const h = size / 2;
  const r = radius;
  const k = 0.62;
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.bezierCurveTo(h - r + r * k, -h, h, -h + r - r * k, h, -h + r);
  s.lineTo(h, h - r);
  s.bezierCurveTo(h, h - r + r * k, h - r + r * k, h, h - r, h);
  s.lineTo(-h + r, h);
  s.bezierCurveTo(-h + r - r * k, h, -h, h - r + r * k, -h, h - r);
  s.lineTo(-h, -h + r);
  s.bezierCurveTo(-h, -h + r - r * k, -h + r - r * k, -h, -h + r, -h);
  return s;
}

/** Molten glass: amber at the hook, orange through the stem, ember at the tail. */
export const MOLTEN = { amber: "#FFC21A", orange: "#FF6A10", ember: "#E8261A" };

export function moltenMaterials({
  emissive = 0,
  attenuation = 150,
  env = 1.5,
  transmission = 1,
} = {}) {
  const ramp = document.createElement("canvas");
  ramp.width = 512;
  ramp.height = 4;
  const g = ramp.getContext("2d");
  const lg = g.createLinearGradient(0, 0, 512, 0);
  lg.addColorStop(0, MOLTEN.amber);
  lg.addColorStop(0.4, MOLTEN.orange);
  lg.addColorStop(1, MOLTEN.ember);
  g.fillStyle = lg;
  g.fillRect(0, 0, 512, 4);
  const tex = new THREE.CanvasTexture(ramp);
  tex.colorSpace = THREE.SRGBColorSpace;
  const base = {
    transmission,
    thickness: 90,
    roughness: 0.025,
    ior: 1.5,
    dispersion: 6,
    attenuationColor: new THREE.Color("#ff9a3c"),
    attenuationDistance: attenuation,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    specularIntensity: 1,
    envMapIntensity: env,
    emissiveIntensity: emissive,
  };
  const mk = (color, map) =>
    new THREE.MeshPhysicalMaterial({
      ...base,
      color: map ? "#ffffff" : color,
      map: map ?? null,
      emissive: new THREE.Color(map ? "#ffffff" : color),
      emissiveMap: map ?? null,
    });
  return {
    stem: mk(MOLTEN.orange, tex),
    top: mk(MOLTEN.amber),
    tail: mk(MOLTEN.ember),
    bar: mk("#FF8A1A"),
  };
}
