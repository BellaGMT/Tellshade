# Illustration materials

The Three.js mesh material carries a color, numerical mode and optional illustrated texture. The shader runs in raster.c. Mesh submission transforms positions and inverse-transpose normals before the depth pass. A separate finishing pass composites the shell, liquid, ink and background.

| Mode | Use | Rule |
| --- | --- | --- |
| 1, 2 | Outer and inner glass | Retain near and far hits and cavity depths. Wall thickness survives rotation. The volume cap has zero normals and contributes no visible chord. |
| 4 | Rim, trim and flame core | Fixed paint. Keep it narrow. |
| 5 | Brass and gold | Wide light bands and tight reflected stripes. Use geometry for raised fittings. |
| 6 | Paper, printed panels | Low sheen. Paint lettering into face-local canvases. Paper faces use 896 by 1080 textures. |
| 7 | Glazed and faceted parts | Controlled pale glint. Model the facets or wax drips explicitly. |
| 8 | Stem and foot | Narrow cool-to-warm transition and a light stroke along the stem. |
| 9 | Dark covers, wood and fittings | Diffuse tone bands with a broader, quieter specular response. |

The lamp is separate from the model quaternion. Glass refraction samples displaced screen coordinates and the distant surface is attenuated behind wine. This is an illustrated optical approximation. It cannot trace arbitrary nested transparent surfaces. A soft projected shadow provides grounding on the inspection desk.

For a new material, test a basic shape under both lamp positions and against adjacent materials before authoring fine grain. Edit the C source and recompile using INSPECTION_SYSTEM.md.
