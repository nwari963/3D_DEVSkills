# Motion Simulation — Research Notes

Research date: 2026-08-21. Sources:

- [Geometry Nodes Baking — Blender 5.2 LTS Manual](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/baking.html): baking saves/loads intermediate geometry, requires a saved blend file, does not write to disk until baked, and is not guaranteed cross-version compatible.
- [Mesh Cache Modifier — Blender Manual](https://docs.blender.org/manual/en/latest/modeling/modifiers/modify/mesh_cache.html): external mesh caches rely on consistent vertex order and have explicit timing/axis mapping behavior.

A successful bake is incomplete until replayed from its declared cache path.
