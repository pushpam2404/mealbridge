#include "kit.h"
#include "shots.h"

// A kitchen's surplus, packed in a bread crate and waiting to be collected.
namespace {
constexpr float kAcross = 2.22f, kDeep = 1.14f, kFloor = .10f, kRim = 2.66f;  // inside of the crate

class Packing {
 public:
  Packing(Scene& scene, uint32_t seed) : scene(scene), rng(seed) {}

  struct Pose { float x, y, turn, tilt, towards; };

  /** Drops one in, then shakes it down: small moves are kept while they let it sink. Nothing ends up above `highest`. */
  void toss(const MeshPtr& mesh, float lean, float highest, Vec colour = 1) {
    tone = colour;
    Pose best{};
    float lowest = 1e30f;
    for (int t = 0; t < 14; t++) { consider({between(-kAcross, kAcross), between(-kDeep, kDeep), between(0, 2 * kPi), between(0, lean), between(0, 2 * kPi)}, mesh, best, lowest); }
    settle(mesh, best, lowest, lean, highest);
  }

  /** The same from a chosen spot. */
  void put(const MeshPtr& mesh, Pose pose, float lean) {
    float lowest = 1e30f;
    tone = 1;
    Pose best = pose;
    consider(pose, mesh, best, lowest);
    settle(mesh, best, lowest, lean, 1e30f);
  }

 private:
  Scene& scene;
  Rng rng;
  Vec tone = 1;
  float between(float a, float b) { return mix(a, b, rng()); }

  /** Lets the thing down until it touches what is already there. */
  Instance rest(const MeshPtr& mesh, Pose p) const {
    Instance i = place(mesh, {p.x, p.y, 20}, p.turn, 1, p.tilt, p.towards);
    float drop = i.lo.z - kFloor;
    for (size_t k = 0; k < mesh->verts.size(); k += 9) {
      Hit hit;
      Vec v = i.point(mesh->verts[k].p);
      if (v.z < (i.lo.z + i.hi.z) / 2 && scene.intersect({v, {0, 0, -1}}, hit)) { drop = std::min(drop, hit.t); }
    }
    return place(mesh, {p.x, p.y, 20 - drop - .02f}, p.turn, 1, p.tilt, p.towards);
  }

  void consider(Pose p, const MeshPtr& mesh, Pose& best, float& lowest) const {
    Instance i = rest(mesh, p);
    float over = i.lo.z > kRim - .5f ? .25f : 0;  // the top of the heap may lean out a little
    bool inside = i.lo.x > -kAcross - over && i.hi.x < kAcross + over && i.lo.y > -kDeep - over && i.hi.y < kDeep + over;
    float height = (i.lo.z + i.hi.z) / 2;
    if (inside && height < lowest) { lowest = height; best = p; }
  }

  void settle(const MeshPtr& mesh, Pose best, float lowest, float lean, float highest) {
    if (lowest >= 1e30f) { return; }
    for (int t = 0; t < 90; t++) {
      float r = t < 45 ? .35f : .12f;
      Pose p{best.x + between(-r, r), best.y + between(-r, r), best.turn + between(-r, r), std::clamp(best.tilt + between(-r, r), 0.f, lean), best.towards + between(-r, r)};
      consider(p, mesh, best, lowest);
    }
    Instance i = rest(mesh, best);
    if (i.hi.z > highest) { return; }
    i.tone = tone * between(.94f, 1.03f);
    scene.add(i);
    scene.build();
  }
};

Shot table() {
  Shot shot;
  shot.view.eye = {-9.5f, -25, 13.5f};
  shot.view.target = {-.25f, 0, 1.80f};
  shot.view.fov = 15.3f;
  shot.view.width = 1200;
  shot.view.height = 960;
  shot.view.ground = {.62f, .50f, .34f};
  shot.studio = "studio_small_09";
  shot.turn = 60;
  shot.peak = 40;
  shot.exposure = .85f;
  Instance box = place(loadScan("plastic_crate_03"), {});
  box.tone = {.80f, .34f, .32f};  // the scan is sun-bleached; this one is newer
  shot.scene.add(box);
  shot.scene.build();
  return shot;
}
}  // namespace

Shot emptyCrate() { return table(); }

Shot crate() {
  Shot shot = table();
  MeshPtr potato = loadScan("sweet_potato"), onion = loadScan("yellow_onion"), apple = loadScan("food_apple_01"), croissant = loadScan("croissant"), bananas = loadScan("bananas", "bananas_bunch");
  MeshPtr buns[] = {loadScan("hamburger_buns", "hamburger_buns_01"), loadScan("hamburger_buns", "hamburger_buns_02"), loadScan("hamburger_buns", "hamburger_buns_03")};
  Packing pack(shot.scene, 5);
  for (int i = 0; i < 50; i++) { pack.toss(i % 3 ? potato : onion, kPi, 1.75f); }
  for (int i = 0; i < 34; i++) { pack.toss(i % 4 ? apple : onion, .8f, 2.55f); }
  pack.put(bananas, {-1.05f, 0, 1.5f, .1f, 1.2f}, .35f);
  for (int i = 0; i < 5; i++) { pack.toss(croissant, .5f, 3.5f); }
  for (int i = 0; i < 7; i++) { pack.toss(buns[i % 3], .5f, 3.6f, {1, .90f, .76f}); }
  return shot;
}
