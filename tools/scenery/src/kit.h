#pragma once
#include <string>
#include "scene.h"
#include "shapes.h"

/** A scanned model from assets/ (or one named part of it), one unit to 10 cm, standing on its origin. */
MeshPtr loadScan(const std::string& name, const std::string& part = "");

namespace paint {
/** Stainless steel brushed around the vertical through the origin, with the faint waves of pressed sheet. */
Material turnedSteel(float roughness, int seed);
/** The same steel brushed along `grain`. */
Material barSteel(float roughness, Vec grain, int seed);
Material paper(Vec colour);
Material plain(Vec colour, float roughness);
}  // namespace paint
