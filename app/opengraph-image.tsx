import { ImageResponse } from "next/og";
import { getPortfolioContent } from "@/lib/portfolio-content";

export const alt = "Portfolio preview";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image() {
  const content = await getPortfolioContent();
  const skills = content.skills.slice(0, 6);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFF8F0",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              background: "#111",
              color: "#fff",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 3,
              padding: "10px 22px",
              borderRadius: 10,
            }}
          >
            PORTFOLIO
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#111",
              maxWidth: 1000,
            }}
          >
            {content.fullName}
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 38,
              fontWeight: 600,
              color: "#555",
            }}
          >
            {content.role}
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {skills.map((skill, index) => (
            <div
              key={skill}
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 700,
                color: "#111",
                background:
                  index % 3 === 0
                    ? "#F5A623"
                    : index % 3 === 1
                      ? "#4FC3B0"
                      : "#FF8FAB",
                padding: "8px 18px",
                borderRadius: 8,
              }}
            >
              {skill}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
