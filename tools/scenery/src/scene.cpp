#include "scene.h"

void Mesh::tri(uint32_t a, uint32_t b, uint32_t c, int material) {
  index.insert(index.end(), {a, b, c});
  triMaterial.push_back(uint16_t(material));
}

void Mesh::smoothNormals() {
  std::vector<Vec> sum(verts.size());
  for (size_t t = 0; t < triangles(); t++) {
    uint32_t a = index[t * 3], b = index[t * 3 + 1], c = index[t * 3 + 2];
    Vec n = cross(verts[b].p - verts[a].p, verts[c].p - verts[a].p);
    sum[a] += n; sum[b] += n; sum[c] += n;
  }
  for (size_t i = 0; i < verts.size(); i++) {
    if (dot(verts[i].n, verts[i].n) == 0) { verts[i].n = normalize(sum[i]); }
  }
}

bool Mesh::cutOut(uint32_t t, float u, float v) const {
  const Material& m = materials[triMaterial[t]];
  if (!m.mask) { return false; }
  const Vertex &a = verts[index[t * 3]], &b = verts[index[t * 3 + 1]], &c = verts[index[t * 3 + 2]];
  float w = 1 - u - v;
  return m.mask->sample(a.u * w + b.u * u + c.u * v, a.v * w + b.v * u + c.v * v).x < 0.5f;
}

Vertex Mesh::interpolate(const Hit& hit) const {
  const Vertex &a = verts[index[hit.tri * 3]], &b = verts[index[hit.tri * 3 + 1]], &c = verts[index[hit.tri * 3 + 2]];
  float w = 1 - hit.u - hit.v;
  return {a.p * w + b.p * hit.u + c.p * hit.v, normalize(a.n * w + b.n * hit.u + c.n * hit.v),
          a.u * w + b.u * hit.u + c.u * hit.v, a.v * w + b.v * hit.u + c.v * hit.v};
}

Instance place(MeshPtr mesh, Vec at, float turn, float scale, float tilt, float tiltTowards) {
  Instance i;
  // Tilt about a level axis, then turn about the vertical.
  Vec axis{-std::sin(tiltTowards), std::cos(tiltTowards), 0};
  auto rotate = [](Vec v, Vec k, float a) { return v * std::cos(a) + cross(k, v) * std::sin(a) + k * (dot(k, v) * (1 - std::cos(a))); };
  auto column = [&](Vec v) { return rotate(rotate(v, {0, 0, 1}, turn), axis, tilt); };
  Vec x = column({1, 0, 0}), y = column({0, 1, 0}), z = column({0, 0, 1});
  i.x = x * scale; i.y = y * scale; i.z = z * scale;
  i.ix = x / scale; i.iy = y / scale; i.iz = z / scale;
  i.origin = at;
  Vec lo = mesh->nodes[0].lo, hi = mesh->nodes[0].hi;
  i.lo = 1e30f; i.hi = -1e30f;
  for (int k = 0; k < 8; k++) {
    Vec p = i.point({k & 1 ? hi.x : lo.x, k & 2 ? hi.y : lo.y, k & 4 ? hi.z : lo.z});
    i.lo = min(i.lo, p); i.hi = max(i.hi, p);
  }
  i.mesh = std::move(mesh);
  return i;
}

Vec Scene::surfaceAt(const Ray& ray, const Hit& hit, Surface& out, Vec& geometric) const {
  const Instance& i = instances[hit.instance];
  const Mesh& mesh = *i.mesh;
  Vertex at = mesh.interpolate(hit);
  const Material& m = mesh.materials[mesh.triMaterial[hit.tri]];
  out = m.base;
  out.normal = at.n;
  const Vertex &a = mesh.verts[mesh.index[hit.tri * 3]], &b = mesh.verts[mesh.index[hit.tri * 3 + 1]], &c = mesh.verts[mesh.index[hit.tri * 3 + 2]];
  if (m.map) { out.albedo = m.map->sample(at.u, at.v); }
  if (m.rough) {
    Vec r = m.rough->sample(at.u, at.v);
    out.roughness = r.y;
    out.metal = r.z > 0.5f;
  }
  if (m.bumps) {
    float u1 = b.u - a.u, v1 = b.v - a.v, u2 = c.u - a.u, v2 = c.v - a.v, det = u1 * v2 - u2 * v1;
    if (std::abs(det) > 1e-12f) {
      Vec e1 = b.p - a.p, e2 = c.p - a.p;
      Vec along = (e1 * v2 - e2 * v1) / det, down = (e2 * u1 - e1 * u2) / det;
      along = normalize(along - at.n * dot(along, at.n));
      down = normalize(down - at.n * dot(down, at.n));
      Vec n = m.bumps->sample(at.u, at.v) * 2 - Vec(1);
      out.normal = normalize(along * n.x - down * n.y + at.n * n.z);
    }
  }
  if (m.shade) { m.shade(at, out); }
  out.albedo *= i.tone;
  geometric = i.normal(normalize(cross(b.p - a.p, c.p - a.p)));
  out.normal = i.normal(out.normal);
  if (dot(out.grain, out.grain) > 0) { out.grain = i.direction(out.grain); }
  if (dot(geometric, ray.d) > 0) { geometric = -geometric; }
  if (dot(out.normal, geometric) < 0) { out.normal = -out.normal; }
  return ray.o + ray.d * hit.t;
}
