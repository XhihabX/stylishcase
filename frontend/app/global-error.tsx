"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Inter, system-ui, sans-serif", background: "#F8F7F4", color: "#12231E" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
          <div style={{ maxWidth: "420px", width: "100%", background: "#fff", borderRadius: "24px", border: "1px solid #EAE8E2", padding: "32px", textAlign: "center" }}>
            <h1 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "8px" }}>Stylish Case BD</h1>
            <p style={{ fontSize: "14px", color: "#5A6B65", marginBottom: "20px" }}>
              একটি সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => reset()}
              style={{ background: "#0E3A2F", color: "#fff", border: "none", borderRadius: "999px", padding: "10px 24px", fontWeight: 600, cursor: "pointer" }}
            >
              Reload Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
