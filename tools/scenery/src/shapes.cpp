#include "shapes.h"

void addEllipsoid(Mesh& mesh, Vec c, Vec r, int material, float power, int detail) {
  auto bent = [power](float v) { return std::copysign(std::pow(std::abs(v), power), v); };
  addSheet(mesh, detail * 2, detail, material, [&](float u, float v) {
    float a = u * 2 * kPi, b = (v - 0.5f) * kPi;
    return c + r * Vec{bent(std::cos(b)) * bent(std::cos(a)), bent(std::cos(b)) * bent(std::sin(a)), bent(std::sin(b))};
  });
}

void addBox(Mesh& mesh, Vec lo, Vec hi, float round, int material) {
  constexpr int kArc = 5;
  Vec middle = (lo + hi) * 0.5f, half = (hi - lo) * 0.5f - Vec(round);
  // A ball cut into eight and pulled apart: the gaps between the pieces become the flat sides.
  struct Step { float angle, side; };
  std::vector<Step> around, over;
  for (int quarter = 0; quarter < 4; quarter++) {
    for (int i = 0; i <= kArc; i++) { around.push_back({(quarter + float(i) / kArc) * kPi / 2, float(quarter)}); }
  }
  around.push_back({0, 0});
  for (int half = 0; half < 2; half++) {
    for (int i = 0; i <= kArc; i++) { over.push_back({(half - 1 + float(i) / kArc) * kPi / 2, half ? 1.f : -1.f}); }
  }
  uint32_t base = uint32_t(mesh.verts.size());
  int across = int(around.size()) - 1, along = int(over.size()) + 1;
  addSheet(mesh, across, along, material, [&](float u, float v) {
    Step a = around[std::lround(u * across)];
    int row = int(std::lround(v * along));
    if (row == 0 || row == along) { return middle + Vec{0, 0, row ? half.z + round : -half.z - round}; }
    Step b = over[row - 1];
    Vec corner{a.side == 0 || a.side == 3 ? half.x : -half.x, a.side < 2 ? half.y : -half.y, b.side * half.z};
    return middle + corner + Vec{std::cos(b.angle) * std::cos(a.angle), std::cos(b.angle) * std::sin(a.angle), std::sin(b.angle)} * round;
  });
  for (size_t i = base; i < mesh.verts.size(); i++) {
    Vertex& v = mesh.verts[i];
    Vec d = v.p - middle;
    v.n = normalize(d - max(-half, min(half, d)));
  }
}

void addTube(Mesh& mesh, const std::vector<Vec>& path, const std::vector<float>& radius, int material, int sides) {
  int last = int(path.size()) - 1;
  // One extra ring at each end closes the bar.
  addSheet(mesh, sides, last + 2, material, [&](float u, float v) {
    int ring = int(std::lround(v * (last + 2))) - 1, i = std::clamp(ring, 0, last);
    Vec d = normalize(path[std::min(i + 1, last)] - path[std::max(i - 1, 0)]);
    Vec side = normalize(cross(d, std::abs(d.z) > 0.9f ? Vec{1, 0, 0} : Vec{0, 0, 1})), up = cross(side, d);
    float r = ring == i ? radius[i] : 0, a = u * 2 * kPi;
    return path[i] + (side * std::cos(a) + up * std::sin(a)) * r;
  });
}

std::vector<Vec> bend(const std::vector<Vec>& p, int steps) {
  std::vector<Vec> out;
  int n = int(p.size());
  for (int i = 0; i + 1 < n; i++) {
    Vec a = p[std::max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[std::min(i + 2, n - 1)];
    for (int s = 0; s < steps; s++) {
      float t = float(s) / steps;
      out.push_back((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * (t * t) + (b * 3 - a - c * 3 + d) * (t * t * t)) * 0.5f);
    }
  }
  out.push_back(p.back());
  return out;
}

std::vector<Point> filleted(const std::vector<Vec>& corners) {
  std::vector<Point> out;
  for (size_t i = 0; i < corners.size(); i++) {
    Vec c = corners[i];
    if (c.z <= 0 || i == 0 || i + 1 == corners.size()) { out.push_back({c.x, c.y}); continue; }
    Vec here{c.x, c.y, 0}, in = Vec{corners[i - 1].x, corners[i - 1].y, 0} - here, on = Vec{corners[i + 1].x, corners[i + 1].y, 0} - here;
    float cut = std::min({c.z, length(in) * 0.49f, length(on) * 0.49f});
    Vec from = here + normalize(in) * cut, to = here + normalize(on) * cut;
    for (int k = 0; k <= 8; k++) {
      float t = k / 8.f;
      Vec p = from * ((1 - t) * (1 - t)) + here * (2 * t * (1 - t)) + to * (t * t);
      out.push_back({p.x, p.y});
    }
  }
  return out;
}

void addTurned(Mesh& mesh, Vec c, const std::vector<Point>& outline, int material, int sides) {
  int last = int(outline.size()) - 1;
  size_t base = mesh.verts.size();
  addSheet(mesh, sides, last, material, [&](float u, float v) {
    Point p = outline[std::lround(v * last)];
    float a = (std::lround(u * sides) % sides) * 2 * kPi / sides;
    return c + Vec{p.x * std::cos(a), p.x * std::sin(a), p.y};
  });
  for (int j = 0; j <= last; j++) {
    // The longer neighbour decides, so flat parts stay flat right up to their rounded corners.
    Vec d;
    for (int k = std::max(j - 1, 0); k < std::min(j + 1, last); k++) {
      Vec part{outline[k + 1].x - outline[k].x, outline[k + 1].y - outline[k].y, 0};
      if (dot(part, part) > 0) { d += part; }
    }
    d = normalize(d);
    for (int i = 0; i <= sides; i++) {
      float a = (i % sides) * 2 * kPi / sides;
      mesh.verts[base + size_t(j) * (sides + 1) + i].n = normalize({d.y * std::cos(a), d.y * std::sin(a), -d.x});
    }
  }
}

void addStrap(Mesh& mesh, const std::vector<Vec>& path, Vec across, float wide, float thick, int material) {
  constexpr int kArc = 4;
  int last = int(path.size()) - 1, sides = 4 * (kArc + 1);
  float r = thick * 0.42f;
  size_t base = mesh.verts.size();
  std::vector<Vec> normals;
  addSheet(mesh, sides, last + 2, material, [&](float u, float v) {
    int ring = int(std::lround(v * (last + 2))) - 1, i = std::clamp(ring, 0, last), k = int(std::lround(u * sides)) % sides;
    Vec d = normalize(path[std::min(i + 1, last)] - path[std::max(i - 1, 0)]);
    Vec side = normalize(across - d * dot(across, d)), up = cross(d, side);
    int quarter = k / (kArc + 1);
    float a = (quarter + float(k % (kArc + 1)) / kArc) * kPi / 2;
    Vec n = side * std::cos(a) + up * std::sin(a);
    Vec corner = side * ((quarter == 0 || quarter == 3 ? 1 : -1) * (wide / 2 - r)) + up * ((quarter < 2 ? 1 : -1) * (thick / 2 - r));
    normals.push_back(ring == i ? n : ring < 0 ? -d : d);
    return path[i] + (ring == i ? corner + n * r : Vec(0.f));
  });
  for (size_t i = 0; i < normals.size(); i++) { mesh.verts[base + i].n = normals[i]; }
}
