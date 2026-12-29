import { ImageResponse } from "next/og";

export const alt = "Mychart — A calm workspace for active traders";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          backgroundColor: "#f5f5f1",
          color: "#111312",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "28px",
            fontWeight: 800,
            letterSpacing: "-0.04em",
          }}
        >
          <span>MYC</span>
          <span
            style={{
              backgroundColor: "#4e9a57",
              color: "#ffffff",
              padding: "4px 10px",
              borderRadius: "4px",
              fontSize: "20px",
            }}
          >
            RT
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              columnGap: "18px",
              fontSize: "78px",
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: "-0.04em",
              maxWidth: "820px",
            }}
          >
            <span>A Calm Workspace</span>
            <span>for Active</span>
            <span style={{ color: "#4e9a57" }}>Traders</span>
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#4c524e",
              maxWidth: "720px",
              lineHeight: 1.4,
            }}
          >
            Read the chart, record what you did, and review the habits behind
            your results.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(17,19,18,0.14)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#6e7470",
          }}
        >
          <span>Chart · Record · Review</span>
          <span>Mychart</span>
        </div>
      </div>
    ),
    size,
  );
}
