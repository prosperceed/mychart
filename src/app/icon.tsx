import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "6px",
          backgroundColor: "#111312",
          color: "#63b56c",
          fontSize: "18px",
          fontWeight: 800,
        }}
      >
        M
      </div>
    ),
    size,
  );
}
