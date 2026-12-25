#include "kit.h"
#include "shots.h"

// A three-tier steel tiffin carrier on its way to a shelter, with a blank torn ticket tied to the handle.
namespace {
constexpr float kTier = 0.60f;
constexpr float kLid = 3 * kTier;

void addTier(Mesh& mesh, float z, int steel) {
  addTurned(mesh, {0, 0, z}, filleted({{0, .015f, 0}, {.672f, .015f, .03f}, {.690f, .035f, .02f}, {.715f, .10f, .05f}, {.722f, .50f, .03f}, {.722f, .545f, .012f}, {.752f, .55f, .014f}, {.752f, .592f, .018f}, {.705f, .597f, .01f}, {.695f, .56f, 0}}), steel);
}

void addLid(Mesh& mesh, int steel) {
  addTurned(mesh, {0, 0, kLid}, filleted({{.70f, .003f, 0}, {.768f, .003f, .01f}, {.768f, .085f, .03f}, {.735f, .115f, .02f}, {.60f, .122f, .03f}, {.565f, .165f, .03f}, {.30f, .195f, .1f}, {0, .20f, 0}}), steel);
}

void addFrame(Mesh& mesh, int steel) {
  std::vector<Vec> bottom{{-.775f, 0, .10f}, {-.767f, 0, .02f}, {-.72f, 0, -.012f}, {0, 0, -.012f}, {.72f, 0, -.012f}, {.767f, 0, .02f}, {.775f, 0, .10f}};
  std::vector<Vec> loop{{.775f, 0, .10f}, {.775f, 0, .7f}, {.775f, 0, 1.4f}, {.775f, 0, 1.98f}};
  addStrap(mesh, bend(bottom, 8), {0, 1, 0}, .15f, .024f, steel);
  for (float side : {1.f, -1.f}) {
    std::vector<Vec> up;
    for (Vec p : loop) { up.push_back({p.x * side, 0, p.z}); }
    addStrap(mesh, bend(up, 8), {0, 1, 0}, .15f, .024f, steel);
    for (int tier = 0; tier < 3; tier++) {
      float z = tier * kTier + .30f;
      addBox(mesh, {side > 0 ? .69f : -.803f, -.10f, z - .032f}, {side > 0 ? .803f : -.69f, .10f, z + .032f}, .010f, steel);
    }
    addTube(mesh, {{.79f * side, -.112f, 1.955f}, {.79f * side, .112f, 1.955f}}, .028f, steel, 24);
    addEllipsoid(mesh, {.79f * side, -.112f, 1.955f}, {.04f, .018f, .04f}, steel);
  }
  std::vector<Vec> arch{{.777f, 0, 1.955f}, {.772f, 0, 2.15f}, {.70f, 0, 2.42f}, {.50f, 0, 2.60f}, {.25f, 0, 2.665f}, {0, 0, 2.68f}, {-.25f, 0, 2.665f}, {-.50f, 0, 2.60f}, {-.70f, 0, 2.42f}, {-.772f, 0, 2.15f}, {-.777f, 0, 1.955f}};
  addStrap(mesh, bend(arch, 10), {0, 1, 0}, .125f, .026f, steel);
  std::vector<Vec> grip;
  std::vector<float> radius;
  for (int i = 0; i <= 48; i++) {
    float x = -.36f + .72f * i / 48, end = saturate((.36f - std::abs(x)) / .06f);
    grip.push_back({x, 0, 2.68f - .11f * x * x});
    radius.push_back(.066f * std::sqrt(.25f + .75f * end * (2 - end)));
  }
  addTube(mesh, grip, radius, steel, 40);
}

/** Two strands of cotton twisted round each other. */
void addString(Mesh& mesh, const std::vector<Vec>& through, int cotton) {
  std::vector<Vec> path = bend(through, 40);
  for (int strand = 0; strand < 2; strand++) {
    std::vector<Vec> line;
    float run = 0;
    for (size_t i = 0; i < path.size(); i++) {
      Vec d = normalize(path[std::min(i + 1, path.size() - 1)] - path[i ? i - 1 : 0]);
      if (i) { run += length(path[i] - path[i - 1]); }
      Frame f(d);
      float a = run * 70 + strand * kPi;
      line.push_back(path[i] + (f.t * std::cos(a) + f.b * std::sin(a)) * .0085f);
    }
    addTube(mesh, line, .0105f, cotton, 8);
  }
}

constexpr Vec kKnot{1.12f, -.62f, 1.80f};
constexpr float kLean = 7 * kPi / 180;

/** The stub of the ticket, torn along its perforation, slightly curled. */
void addTag(Mesh& mesh, int paper) {
  constexpr float kWide = 1.16f, kHigh = .82f, kTooth = .105f;
  addSheet(mesh, 176, 60, paper, [&](float u, float v) {
    float x = (u - .5f) * kWide, saw = std::abs(std::fmod(u * kWide / kTooth, 1.f) - .5f) * 2;
    float torn = saw * .075f + noise2(u * 90, 3, 5) * .012f;
    float down = -(torn + v * (kHigh - torn));
    float curl = .05f * v * v - .10f * (u - .5f) * (u - .5f) + .012f * std::sin(u * 5 + v * 3);
    float c = std::cos(kLean), s = std::sin(kLean);
    return kKnot + Vec{x * c + down * s, curl - .02f, down * c - x * s + .10f};
  });
}
}  // namespace

Shot tiffin() {
  auto body = std::make_shared<Mesh>();
  body->materials = {paint::turnedSteel(.30f, 3), paint::barSteel(.27f, {0, 0, 1}, 11), paint::plain({.72f, .62f, .46f}, .9f), paint::paper({.86f, .85f, .82f})};
  for (int i = 0; i < 3; i++) { addTier(*body, i * kTier, 0); }
  addLid(*body, 0);
  addFrame(*body, 1);
  std::vector<Vec> loop;
  for (int i = 0; i <= 12; i++) {
    float a = i * kPi / 6;
    loop.push_back({.47f + .012f * a, .088f * std::cos(a), 2.615f + .036f * std::sin(a)});
  }
  addString(*body, loop, 2);
  addString(*body, {{.50f, -.085f, 2.605f}, {.52f, -.13f, 2.52f}, {.63f, -.28f, 2.27f}, {.88f, -.52f, 2.02f}, kKnot + Vec{-.02f, -.075f, .02f}, kKnot + Vec{0, -.02f, -.005f}, kKnot + Vec{.02f, .06f, -.02f}}, 2);
  std::vector<Vec> eyelet;
  for (int i = 0; i <= 32; i++) { eyelet.push_back(kKnot + Vec{.034f * std::cos(i * kPi / 16), -.028f, .034f * std::sin(i * kPi / 16)}); }
  addTube(*body, eyelet, .010f, 1, 14);
  addTag(*body, 3);
  body->smoothNormals();
  body->build();

  Shot shot;
  shot.scene.add(place(body, {}, -.10f));
  shot.scene.build();
  shot.view.eye = {.3f, -14, 3.9f};
  shot.view.target = {.42f, 0, 1.33f};
  shot.view.fov = 12.3f;
  shot.view.width = 230;
  shot.view.height = 240;
  shot.view.table = false;
  shot.studio = "studio_small_09";
  shot.turn = 330;
  shot.peak = 60;
  shot.exposure = .85f;
  return shot;
}
