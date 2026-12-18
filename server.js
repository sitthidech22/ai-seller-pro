const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 10000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "*";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.use(cors({
  origin: FRONTEND_ORIGIN === "*" ? true : FRONTEND_ORIGIN.split(",").map(s => s.trim()),
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ app: "AI Seller Pro API", status: "online", endpoints: ["/health", "/api/generate-script"] });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", aiConfigured: Boolean(GEMINI_API_KEY), model: GEMINI_MODEL });
});

app.post("/api/generate-script", async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(503).json({
        error: "AI ยังไม่ได้ตั้งค่า กรุณาเพิ่ม GEMINI_API_KEY ใน Environment ของ Backend"
      });
    }

    const { productName, productDetails = "", style = "รีวิวจริงใจ", duration = 30 } = req.body || {};
    if (!productName || typeof productName !== "string" || !productName.trim()) {
      return res.status(400).json({ error: "กรุณาระบุชื่อสินค้า" });
    }

    const safeDuration = Math.min(90, Math.max(10, Number(duration) || 30));
    const prompt = `
คุณเป็นนักเขียนสคริปต์วิดีโอขายสินค้า TikTok ภาษาไทย
สร้างสคริปต์ความยาวประมาณ ${safeDuration} วินาที
รูปแบบ: ${style}
ชื่อสินค้า: ${productName.trim()}
ข้อมูลสินค้าที่ผู้ใช้ให้มา: ${String(productDetails).slice(0, 4000)}

ข้อกำหนด:
- เปิดด้วย Hook ที่ดึงความสนใจใน 3 วินาทีแรก
- แบ่งฉากและระบุเวลาโดยประมาณ
- มีคำพูดภาษาไทยสำหรับเสียงพากย์
- แนะนำเฉพาะคุณสมบัติที่มีอยู่ในข้อมูล ห้ามแต่งสรรพคุณ ราคา รีวิว หรือผลลัพธ์
- ถ้าข้อมูลไม่พอ ให้ใช้ถ้อยคำกลาง ๆ และระบุจุดที่ต้องตรวจสอบ
- ปิดท้ายด้วย CTA ให้ดูรายละเอียดสินค้าในตะกร้า โดยไม่กล่าวอ้างเกินจริง
- เพิ่มแคปชั่นและแฮชแท็กที่เกี่ยวข้อง
- ส่งคำตอบเป็นภาษาไทย อ่านง่าย
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("Gemini API error:", response.status, JSON.stringify(data).slice(0, 1500));
      return res.status(502).json({
        error: "AI Provider ตอบกลับไม่สำเร็จ",
        providerStatus: response.status,
        detail: data?.error?.message || "ตรวจสอบ API key, สิทธิ์ และโควตา"
      });
    }

    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n").trim();
    if (!text) return res.status(502).json({ error: "AI ไม่ส่งข้อความกลับมา กรุณาลองใหม่" });

    res.json({ success: true, script: text, model: GEMINI_MODEL });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "เกิดข้อผิดพลาดใน Backend" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`AI Seller Pro API listening on ${PORT}`);
});
