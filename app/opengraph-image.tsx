import { ImageResponse } from "next/og";

import { getOgEmployerLine, JOB_TITLE, SITE_NAME, SITE_URL } from "@/lib/site";

export const alt = `${SITE_NAME}, ${JOB_TITLE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const employerLine = getOgEmployerLine();

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-start",
        width: "100%",
        height: "100%",
        padding: "80px",
        backgroundColor: "#0b1117",
        color: "#f8fafc",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 56,
          height: 56,
          borderRadius: 14,
          backgroundColor: "#15202b",
          border: "1px solid rgba(255,255,255,0.12)",
          marginBottom: 40,
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            backgroundColor: "#14b8a6",
          }}
        />
      </div>
      <div
        style={{
          fontSize: 56,
          fontWeight: 600,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          marginBottom: 16,
        }}
      >
        {SITE_NAME}
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 500,
          color: "#14b8a6",
          marginBottom: 12,
        }}
      >
        {JOB_TITLE}
      </div>
      <div
        style={{
          fontSize: 22,
          color: "#94a3b8",
        }}
      >
        {employerLine}
      </div>
      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: 80,
          left: 80,
          fontSize: 18,
          color: "#64748b",
        }}
      >
        {new URL(SITE_URL).host}
      </div>
    </div>,
    { ...size }
  );
}
