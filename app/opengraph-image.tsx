import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { getOgEmployerLine, JOB_TITLE, SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = `${SITE_NAME}, ${JOB_TITLE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex versions of the light theme tokens in globals.css.
const PAPER = "#e9eeee";
const INK = "#0b141a";
const MUTED = "#50595e";
const RULE = "#b8c0c3";
const PHOTO_WIDTH = 420;

// next/og needs static TTF fonts and a JPEG or PNG photo.
function readAsset(name: string) {
  return readFile(join(process.cwd(), "assets/og", name));
}

// Read at module scope so the image is still generated once, at build time.
const [expanded, regular, portrait] = await Promise.all([
  readAsset("archivo-expanded-semibold.ttf"),
  readAsset("archivo-regular.ttf"),
  readAsset("portrait.jpg"),
]);

export default function OgImage() {
  const facts = [
    { label: "Works at", value: getOgEmployerLine() },
    { label: "Website", value: new URL(SITE_URL).host },
  ];

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        backgroundColor: PAPER,
        color: INK,
        fontFamily: "Archivo",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img
        src={`data:image/jpeg;base64,${portrait.toString("base64")}`}
        width={PHOTO_WIDTH}
        height={size.height}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          borderLeft: `1px solid ${RULE}`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "center",
            padding: "0 48px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Archivo Expanded",
              fontSize: 120,
              lineHeight: 0.95,
              letterSpacing: "-0.035em",
            }}
          >
            {SITE_NAME.split(" ").map((part) => (
              <div key={part}>{part}</div>
            ))}
          </div>
          <div style={{ marginTop: 28, fontSize: 30 }}>{JOB_TITLE}</div>
        </div>
        {facts.map(({ label, value }) => (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              height: 68,
              padding: "0 48px",
              borderTop: `1px solid ${RULE}`,
              fontSize: 26,
            }}
          >
            <div style={{ width: 160, color: MUTED }}>{label}</div>
            <div>{value}</div>
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Archivo", data: regular, weight: 400, style: "normal" },
        {
          name: "Archivo Expanded",
          data: expanded,
          weight: 600,
          style: "normal",
        },
      ],
    }
  );
}
