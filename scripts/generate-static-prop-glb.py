#!/usr/bin/env python3
"""
generate-static-prop-glb.py
Generates the textured static-prop fixture for 3D_DEVSkills.

Output: fixtures/static-prop/canonical.glb

Asset: a crate — the canonical static game prop. Unlike the web-hero fixture,
this one carries real PBR *textures* (baseColor + normal + ORM), so it
exercises the KTX2 path that factor-only assets leave untested.

  - single 0-1 UV layout
  - 3 texture maps at 512x512 (baseColor, normal, occlusion-roughness-metallic)
  - one material slot
  - low triangle count, targets the mobile profile
  - no animations
"""

import gltflib
import array
import math
import os
import struct
import zlib

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fixtures', 'static-prop')
TEX = 512


# ── Minimal PNG writer (stdlib only — no Pillow dependency) ──────────────────
def write_png(path, pixels, width, height):
    """pixels: flat list of RGB byte triples, row-major."""
    raw = bytearray()
    for y in range(height):
        raw.append(0)  # filter type 0 (None) per scanline
        start = y * width * 3
        raw.extend(pixels[start:start + width * 3])

    def chunk(tag, data):
        c = struct.pack('>I', len(data)) + tag + data
        return c + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)  # 8-bit RGB
    png = (b'\x89PNG\r\n\x1a\n'
           + chunk(b'IHDR', ihdr)
           + chunk(b'IDAT', zlib.compress(bytes(raw), 9))
           + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(png)
    return len(png)


def clamp8(v):
    return max(0, min(255, int(v)))


# ── Procedural crate textures ────────────────────────────────────────────────
def plank_pattern(u, v):
    """Returns (plank_index, edge_distance) for a horizontal plank layout."""
    planks = 4
    fv = v * planks
    idx = int(fv)
    frac = fv - idx
    edge = min(frac, 1.0 - frac)
    return idx, edge


def gen_basecolor():
    px = bytearray()
    for y in range(TEX):
        for x in range(TEX):
            u, v = x / TEX, y / TEX
            idx, edge = plank_pattern(u, v)

            # Wood base tone, varied per plank
            tone = 0.55 + 0.10 * ((idx * 37) % 5) / 5.0
            r, g, b = 150 * tone, 105 * tone, 62 * tone

            # Grain
            grain = math.sin(u * 90 + idx * 2.1) * 0.5 + math.sin(u * 220) * 0.25
            r += grain * 12; g += grain * 8; b += grain * 5

            # Darken the seams between planks
            if edge < 0.03:
                k = edge / 0.03
                r *= 0.45 + 0.55 * k; g *= 0.45 + 0.55 * k; b *= 0.45 + 0.55 * k

            # Metal banding at the vertical edges
            if u < 0.06 or u > 0.94:
                r, g, b = 120, 122, 128

            px += bytes((clamp8(r), clamp8(g), clamp8(b)))
    return px


def gen_normal():
    px = bytearray()
    for y in range(TEX):
        for x in range(TEX):
            u, v = x / TEX, y / TEX
            idx, edge = plank_pattern(u, v)

            # Slope away from plank seams so they read as grooves
            dv = 0.0
            if edge < 0.03:
                dv = (0.03 - edge) / 0.03
                fv = v * 4
                if (fv - int(fv)) > 0.5:
                    dv = -dv

            du = math.sin(u * 220 + idx) * 0.04  # grain relief

            nx, ny, nz = -du, -dv * 0.8, 1.0
            ln = math.sqrt(nx * nx + ny * ny + nz * nz) or 1.0
            nx, ny, nz = nx / ln, ny / ln, nz / ln

            px += bytes((clamp8((nx * 0.5 + 0.5) * 255),
                         clamp8((ny * 0.5 + 0.5) * 255),
                         clamp8((nz * 0.5 + 0.5) * 255)))
    return px


def gen_orm():
    """glTF ORM packing: R=occlusion, G=roughness, B=metallic."""
    px = bytearray()
    for y in range(TEX):
        for x in range(TEX):
            u, v = x / TEX, y / TEX
            idx, edge = plank_pattern(u, v)

            occ = 255
            if edge < 0.05:
                occ = clamp8(120 + 135 * (edge / 0.05))  # seams sit in shadow

            rough = 200 + math.sin(u * 140 + idx * 3) * 18   # wood: rough
            metal = 0

            if u < 0.06 or u > 0.94:                          # metal bands
                rough, metal = 90, 255

            px += bytes((occ, clamp8(rough), clamp8(metal)))
    return px


# ── Geometry: a crate (box with a correct 0-1 UV layout) ─────────────────────
# Each face gets its own 4 verts so UVs and normals stay per-face.
FACES = [
    # (origin, u-edge, v-edge, normal, uv-rect)
    ((-0.5, -0.5,  0.5), (1, 0, 0), (0, 1, 0), (0, 0, 1),   (0.00, 0.00)),  # front
    (( 0.5, -0.5, -0.5), (-1, 0, 0), (0, 1, 0), (0, 0, -1), (0.25, 0.00)),  # back
    ((-0.5, -0.5, -0.5), (0, 0, 1), (0, 1, 0), (-1, 0, 0),  (0.50, 0.00)),  # left
    (( 0.5, -0.5,  0.5), (0, 0, -1), (0, 1, 0), (1, 0, 0),  (0.75, 0.00)),  # right
    ((-0.5,  0.5,  0.5), (1, 0, 0), (0, 0, -1), (0, 1, 0),  (0.00, 0.50)),  # top
    ((-0.5, -0.5, -0.5), (1, 0, 0), (0, 0, 1), (0, -1, 0),  (0.25, 0.50)),  # bottom
]

positions, normals, uvs, indices = [], [], [], []

for origin, ue, ve, n, (u0, v0) in FACES:
    base = len(positions) // 3
    for du, dv in ((0, 0), (1, 0), (1, 1), (0, 1)):
        positions.extend([
            origin[0] + ue[0] * du + ve[0] * dv,
            origin[1] + ue[1] * du + ve[1] * dv,
            origin[2] + ue[2] * du + ve[2] * dv,
        ])
        normals.extend(n)
        # Each face occupies a 0.25 x 0.5 tile of the atlas.
        uvs.extend([u0 + du * 0.25, v0 + dv * 0.5])
    indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])


# ── Write textures ───────────────────────────────────────────────────────────
os.makedirs(OUT_DIR, exist_ok=True)
tex_files = {
    'crate_basecolor.png': gen_basecolor(),
    'crate_normal.png': gen_normal(),
    'crate_orm.png': gen_orm(),
}
for name, px in tex_files.items():
    size = write_png(os.path.join(OUT_DIR, name), px, TEX, TEX)
    print(f"  texture {name}: {size / 1024:.1f} KB ({TEX}x{TEX})")


# ── Build glTF ───────────────────────────────────────────────────────────────
model = gltflib.GLTFModel()
model.asset = gltflib.Asset(version="2.0", generator="3D_DEVSkills static-prop fixture generator")
model.scene = 0
model.scenes = [gltflib.Scene(nodes=[0], name="Crate_Scene")]
model.nodes = [gltflib.Node(mesh=0, name="Crate")]

pos_b = array.array('f', positions).tobytes()
nrm_b = array.array('f', normals).tobytes()
uv_b = array.array('f', uvs).tobytes()
idx_b = array.array('H', indices).tobytes()

# Textures are referenced as external files here; the GLB packer embeds them.
img_bytes = []
for name in tex_files:
    with open(os.path.join(OUT_DIR, name), 'rb') as f:
        img_bytes.append(f.read())

# Layout: geometry buffers first, then each image, all 4-byte aligned.
def pad4(b):
    return b + b'\x00' * ((4 - len(b) % 4) % 4)

blobs = [pad4(pos_b), pad4(nrm_b), pad4(uv_b), pad4(idx_b)] + [pad4(i) for i in img_bytes]
offsets, cursor = [], 0
for b in blobs:
    offsets.append(cursor)
    cursor += len(b)
binary = b''.join(blobs)

model.buffers = [gltflib.Buffer(byteLength=len(binary))]
model.bufferViews = [
    gltflib.BufferView(buffer=0, byteOffset=offsets[0], byteLength=len(pos_b), target=34962),
    gltflib.BufferView(buffer=0, byteOffset=offsets[1], byteLength=len(nrm_b), target=34962),
    gltflib.BufferView(buffer=0, byteOffset=offsets[2], byteLength=len(uv_b), target=34962),
    gltflib.BufferView(buffer=0, byteOffset=offsets[3], byteLength=len(idx_b), target=34963),
    gltflib.BufferView(buffer=0, byteOffset=offsets[4], byteLength=len(img_bytes[0])),
    gltflib.BufferView(buffer=0, byteOffset=offsets[5], byteLength=len(img_bytes[1])),
    gltflib.BufferView(buffer=0, byteOffset=offsets[6], byteLength=len(img_bytes[2])),
]

n_verts = len(positions) // 3
xs, ys, zs = positions[0::3], positions[1::3], positions[2::3]

model.accessors = [
    gltflib.Accessor(bufferView=0, componentType=5126, count=n_verts, type="VEC3",
                     max=[max(xs), max(ys), max(zs)], min=[min(xs), min(ys), min(zs)]),
    gltflib.Accessor(bufferView=1, componentType=5126, count=n_verts, type="VEC3"),
    gltflib.Accessor(bufferView=2, componentType=5126, count=n_verts, type="VEC2"),
    gltflib.Accessor(bufferView=3, componentType=5123, count=len(indices), type="SCALAR"),
]

model.images = [
    gltflib.Image(bufferView=4, mimeType="image/png", name="crate_basecolor"),
    gltflib.Image(bufferView=5, mimeType="image/png", name="crate_normal"),
    gltflib.Image(bufferView=6, mimeType="image/png", name="crate_orm"),
]
model.samplers = [gltflib.Sampler(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)]
model.textures = [
    gltflib.Texture(sampler=0, source=0, name="tex_basecolor"),
    gltflib.Texture(sampler=0, source=1, name="tex_normal"),
    gltflib.Texture(sampler=0, source=2, name="tex_orm"),
]

model.materials = [gltflib.Material(
    name="Crate_Wood",
    pbrMetallicRoughness=gltflib.PBRMetallicRoughness(
        baseColorTexture=gltflib.TextureInfo(index=0),
        metallicRoughnessTexture=gltflib.TextureInfo(index=2),
        metallicFactor=1.0,
        roughnessFactor=1.0,
    ),
    normalTexture=gltflib.NormalTextureInfo(index=1),
    occlusionTexture=gltflib.OcclusionTextureInfo(index=2),
)]

model.meshes = [gltflib.Mesh(name="Crate_Mesh", primitives=[gltflib.Primitive(
    attributes=gltflib.Attributes(POSITION=0, NORMAL=1, TEXCOORD_0=2),
    indices=3,
    material=0,
)])]

out_path = os.path.join(OUT_DIR, 'canonical.glb')
gltf = gltflib.GLTF(model=model, resources=[gltflib.GLBResource(binary)])
gltf.export_glb(out_path)

# The PNGs are embedded in the GLB; drop the loose copies.
for name in tex_files:
    os.remove(os.path.join(OUT_DIR, name))

size = os.path.getsize(out_path)
print(f"\nGenerated: {out_path}")
print(f"Size: {size / 1024:.1f} KB ({size} bytes)")
print(f"Vertices: {n_verts}")
print(f"Triangles: {len(indices) // 3}")
print(f"Materials: 1")
print(f"Textures: 3 ({TEX}x{TEX} baseColor / normal / ORM)")
print(f"Animations: 0")
