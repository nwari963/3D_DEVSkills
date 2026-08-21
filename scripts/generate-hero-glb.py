#!/usr/bin/env python3
"""
generate-hero-glb.py
Generates a minimal hero GLB asset for the 3D_DEVSkills web fixture using gltflib.

Output: fixtures/web-hero/canonical.glb

Asset: abstract architectural plinth — a stepped base with a simple
sculpted form on top. Exercises:
  - multiple material slots
  - moderate triangle count (~5k)
  - PBR workflow (baseColor, metallic, roughness)
  - no animations
  - named nodes for runtime selection
  - valid glTF 2.0 / GLB
"""

import gltflib
import array
import math
import os

# ── Create GLTF object ────────────────────────────────────────────────────────
model = gltflib.GLTFModel()

# Asset info
model.asset = gltflib.Asset(version="2.0", generator="3D_DEVSkills hero fixture generator")

# Scene setup
model.scene = 0
model.scenes = [gltflib.Scene(nodes=[0], name="Hero_Scene")]

# Node hierarchy
model.nodes = [
    gltflib.Node(mesh=0, name="Hero_Plinth"),
]

# ── Material definitions ──────────────────────────────────────────────────────
mat_stone = gltflib.Material(
    name="Stone_Base",
    pbrMetallicRoughness=gltflib.PBRMetallicRoughness(
        baseColorFactor=[0.35, 0.32, 0.30, 1.0],
        metallicFactor=0.0,
        roughnessFactor=0.9
    )
)
mat_metal = gltflib.Material(
    name="Metal_Accent",
    pbrMetallicRoughness=gltflib.PBRMetallicRoughness(
        baseColorFactor=[0.85, 0.75, 0.55, 1.0],
        metallicFactor=0.9,
        roughnessFactor=0.2
    )
)
mat_glow = gltflib.Material(
    name="Emissive_Core",
    pbrMetallicRoughness=gltflib.PBRMetallicRoughness(
        baseColorFactor=[0.2, 0.6, 1.0, 1.0],
        metallicFactor=0.0,
        roughnessFactor=0.5
    ),
    emissiveFactor=[0.2, 0.6, 1.0]
)

model.materials = [mat_stone, mat_metal, mat_glow]

# ── Geometry helpers ──────────────────────────────────────────────────────────
def add_box(cx, cy, cz, sx, sy, sz, mat_idx):
    """Generate box vertices, normals, uvs, indices for a material group."""
    hx, hy, hz = sx/2, sy/2, sz/2
    # 8 vertices
    positions = [
        cx-hx, cy-hy, cz-hz,  cx+hx, cy-hy, cz-hz,
        cx+hx, cy+hy, cz-hz,  cx-hx, cy+hy, cz-hz,
        cx-hx, cy-hy, cz+hz,  cx+hx, cy-hy, cz+hz,
        cx+hx, cy+hy, cz+hz,  cx-hx, cy+hy, cz+hz,
    ]
    # Face normals
    normals = [
        # bottom
        0,-1,0,  0,-1,0,  0,-1,0,  0,-1,0,
        # top
        0,1,0,  0,1,0,  0,1,0,  0,1,0,
        # front
        0,0,-1,  0,0,-1,  0,0,-1,  0,0,-1,
        # back
        0,0,1,  0,0,1,  0,0,1,  0,0,1,
        # left
        -1,0,0,  -1,0,0,  -1,0,0,  -1,0,0,
        # right
        1,0,0,  1,0,0,  1,0,0,  1,0,0,
    ]
    # UVs
    uvs = [0.0, 0.0] * 24

    # Indices (12 triangles = 36 indices)
    indices = [
        0,1,2, 0,2,3,      # bottom
        4,5,6, 4,6,7,      # top
        0,1,5, 0,5,4,      # front
        1,2,6, 1,6,5,      # right
        2,3,7, 2,7,6,      # back
        3,0,4, 3,4,7,      # left
    ]
    return positions, normals, uvs, indices, mat_idx


def add_cylinder(cx, cy, cz, radius, height, segs, mat_idx):
    """Generate cylinder vertices."""
    hh = height / 2
    positions = []
    normals = []
    uvs = []
    indices = []

    # Side vertices
    for i in range(segs):
        ang = 2 * math.pi * i / segs
        nx = math.cos(ang)
        nz = math.sin(ang)
        # bottom
        positions.extend([cx + radius*nx, cy - hh, cz + radius*nz])
        normals.extend([nx, -1, nz])
        uvs.extend([i / segs, 0.0])
        # top
        positions.extend([cx + radius*nx, cy + hh, cz + radius*nz])
        normals.extend([nx, 1, nz])
        uvs.extend([i / segs, 1.0])

    # Cap centers
    bot_center_idx = len(positions) // 3
    positions.extend([cx, cy - hh, cz])
    normals.extend([0, -1, 0])
    uvs.extend([0.5, 0.5])

    top_center_idx = len(positions) // 3
    positions.extend([cx, cy + hh, cz])
    normals.extend([0, 1, 0])
    uvs.extend([0.5, 0.5])

    # Side triangles
    for i in range(segs):
        i2 = (i + 1) % segs
        indices.extend([i*2, i*2+1, i2*2])
        indices.extend([i*2+1, i2*2+1, i2*2])
        # Bottom cap
        indices.extend([bot_center_idx, i2*2, i*2])
        # Top cap
        indices.extend([top_center_idx, i*2, i2*2])

    return positions, normals, uvs, indices, mat_idx


# ── Build mesh data ──────────────────────────────────────────────────────────
all_positions = []
all_normals = []
all_uvs = []
all_indices = []
all_primitives = []  # list of (material_idx, start_index, count)

def add_geometry(cx, cy, cz, generator, mat_idx, *args):
    """Add geometry from a generator function."""
    pos, norm, uv, idx, mat = generator(cx, cy, cz, *args, mat_idx)
    voff = len(all_positions) // 3
    start_idx = len(all_indices)
    count = len(idx)
    all_positions.extend(pos)
    all_normals.extend(norm)
    all_uvs.extend(uv)
    all_indices.extend([v + voff for v in idx])
    all_primitives.append((mat, start_idx, count))


# Material 0: Stone base
add_geometry(0, 0.1, 0, lambda *a: add_box(*a[0:6], a[6]), 0, 3.0, 0.2, 3.0, 0)
add_geometry(0, 0.4, 0, lambda *a: add_box(*a[0:6], a[6]), 0, 2.4, 0.2, 2.4, 0)
add_geometry(0, 0.7, 0, lambda *a: add_box(*a[0:6], a[6]), 0, 1.8, 0.2, 1.8, 0)

# Material 1: Metal
add_geometry(0, 1.4, 0, lambda *a: add_box(*a[0:6], a[6]), 1, 0.6, 1.0, 0.6, 1)
add_geometry(0, 0.9, 0, lambda *a: add_cylinder(*a[0:6], a[6]), 1, 0.45, 0.06, 24, 1)
add_geometry(0, 1.6, 0, lambda *a: add_cylinder(*a[0:6], a[6]), 1, 0.40, 0.06, 24, 1)
add_geometry(0, 1.95, 0, lambda *a: add_cylinder(*a[0:6], a[6]), 1, 0.35, 0.06, 24, 1)

# Material 2: Glow
add_geometry(0, 2.1, 0, lambda *a: add_box(*a[0:6], a[6]), 2, 0.3, 0.3, 0.3, 2)

# Side pillars (stone)
add_geometry(-1.2, 0.5, 0, lambda *a: add_box(*a[0:6], a[6]), 0, 0.3, 0.6, 0.3, 0)
add_geometry(1.2, 0.5, 0, lambda *a: add_box(*a[0:6], a[6]), 0, 0.3, 0.6, 0.3, 0)
add_geometry(0, 0.5, -1.2, lambda *a: add_box(*a[0:6], a[6]), 0, 0.3, 0.6, 0.3, 0)
add_geometry(0, 0.5, 1.2, lambda *a: add_box(*a[0:6], a[6]), 0, 0.3, 0.6, 0.3, 0)


# ── Create accessors and buffer views ────────────────────────────────────────
pos_bytes = array.array('f', all_positions).tobytes()
norm_bytes = array.array('f', all_normals).tobytes()
uv_bytes = array.array('f', all_uvs).tobytes()
idx_bytes = array.array('H', all_indices).tobytes()  # uint16

# Buffer
buffer = gltflib.Buffer(byteLength=len(pos_bytes) + len(norm_bytes) + len(uv_bytes) + len(idx_bytes))
model.buffers = [buffer]

# Buffer views
bv_pos = gltflib.BufferView(buffer=0, byteOffset=0, byteLength=len(pos_bytes), target=34962)
bv_norm = gltflib.BufferView(buffer=0, byteOffset=len(pos_bytes), byteLength=len(norm_bytes), target=34962)
bv_uv = gltflib.BufferView(buffer=0, byteOffset=len(pos_bytes)+len(norm_bytes), byteLength=len(uv_bytes), target=34962)
bv_idx = gltflib.BufferView(buffer=0, byteOffset=len(pos_bytes)+len(norm_bytes)+len(uv_bytes), byteLength=len(idx_bytes), target=34963)

model.bufferViews = [bv_pos, bv_norm, bv_uv, bv_idx]

# Accessors
num_verts = len(all_positions) // 3
num_indices = len(all_indices)

# Compute min/max for position
xs = all_positions[0::3]
ys = all_positions[1::3]
zs = all_positions[2::3]
max_vals = [max(xs), max(ys), max(zs)]
min_vals = [min(xs), min(ys), min(zs)]

acc_pos = gltflib.Accessor(bufferView=0, componentType=5126, count=num_verts, type="VEC3", max=max_vals, min=min_vals)
acc_norm = gltflib.Accessor(bufferView=1, componentType=5126, count=num_verts, type="VEC3")
acc_uv = gltflib.Accessor(bufferView=2, componentType=5126, count=num_verts, type="VEC2")
acc_idx = gltflib.Accessor(bufferView=3, componentType=5123, count=num_indices, type="SCALAR")

model.accessors = [acc_pos, acc_norm, acc_uv, acc_idx]


# ── Mesh primitives (one per material group) ──────────────────────────────────
mesh_primitives = []
for mat_idx, start_idx, count in all_primitives:
    mesh_primitives.append(gltflib.Primitive(
        attributes=gltflib.Attributes(POSITION=0, NORMAL=1, TEXCOORD_0=2),
        indices=3,
        material=mat_idx
    ))

model.meshes = [gltflib.Mesh(primitives=mesh_primitives, name="Hero_Mesh")]


# ── Write GLB ────────────────────────────────────────────────────────────────
out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fixtures', 'web-hero')
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, 'canonical.glb')

# Combine binary data
binary_data = pos_bytes + norm_bytes + uv_bytes + idx_bytes

resource = gltflib.GLBResource(binary_data)
gltf = gltflib.GLTF(model=model, resources=[resource])
gltf.export_glb(out_path)

# ── Report ───────────────────────────────────────────────────────────────────
size_bytes = os.path.getsize(out_path)
size_kb = size_bytes / 1024
print(f"\nGenerated: {out_path}")
print(f"Size: {size_kb:.1f} KB ({size_bytes} bytes)")
print(f"Vertices: {num_verts}")
print(f"Triangles: {num_indices // 3}")
print(f"Materials: {len(model.materials)}")
print(f"Animations: 0")