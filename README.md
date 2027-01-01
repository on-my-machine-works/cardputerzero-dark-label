# CardputerZero dark rear sticker

This is a **[1:1 SVG recolor](label.svg)** of M5Stack’s official rear sticker for the **Transparent Black Version** of the CardputerZero (C154-B) and CardputerZero-Lite (C155-B).

![Transparent black CardputerZero with the printed dark sticker in front of a second unit with the original light sticker](docs/images/sticker-fit-test.webp)

*I printed this on synthetic sticker paper without a matte film and laid it over the original sticker to check the fit. A matte film should dial down the colors a bit and make the sticker look even better.*

Open **Releases** on GitHub and expand **Assets** in the latest release. Download `a4.pdf` to test the fit on paper.

## Files for a print shop

Send the shop one pair of files. The PDF and SVG pairs have the same layout.

| Format | Print this file | Cut along these paths |
| --- | --- | --- |
| PDF | `print.pdf` | `cut.pdf` |
| SVG | `print.svg` | `cut.svg` |

The finished label measures **75.6 × 41.5 mm**. Both screw holes have a diameter of 7 mm. The ink extends 2 mm past each edge, this extra part is the bleed. It helps prevent white edges if the cut shifts slightly. The black ink also covers the holes and notches, to help the cutter removes those areas.

1. Align the full **79.6 × 45.5 mm** pages at 100%. Keep both page origins together.
2. Put the cut paths on a separate layer. Set that layer to cut only.
3. Use opaque white adhesive stock. Leave the white letters unprinted.
4. Apply a matte film for a smooth feel and less glare.
5. Test one label. Some letters sit less than 0.3 mm from the edge.
6. Cut both holes first. Then cut the outside shape, including the notches.

- Use the center of each pink line as the cut path. Do not print the pink lines.
- The pink color is a guide. Set the tool or spot color for your cutter.
- The PDF TrimBox marks the rectangle around the finished label. The cut file gives the exact shape.
- The artwork uses sRGB. Ask the shop for a color proof before a large order.

## Test the fit on paper

1. Select A4 paper. Turn off page scaling.
2. Print the A4 sheet at 100%. Measure the scale from 0 to 50. It must be 50 mm long.
3. Cut out the paper template. Place it over the label on your device.
4. Make sure that the screw holes, camera notch, side notch and M5 logo line up.

- The A4 sheet has two copies. The corner marks show the limits of the finished label.
- For a digital cut, align `a4-cut.svg` with the full A4 page.
- Your cutter can require its own registration marks. In that case, use the single-label pair in the table.

## Source and license

- The [MIT License](LICENSE) covers the [scripts](scripts/) and [release workflow](.github/workflows/release.yml).
- [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) covers this README and the [fit test photo](docs/images/sticker-fit-test.webp).

This project is an independent recolor of [M5Stack’s original sticker artwork](https://docs.m5stack.com/en/CardputerZero#appearance-stickers). We found no reuse license on the download page or in the archive.

Neither license covers the sticker artwork (including `label.svg` and the artwork shown in the photo), the generated PDF and SVG files, or third-party trademarks. The original artwork and trademarks belong to their respective owners.
