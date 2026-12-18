# AI Seller Pro Backend (ทดลอง)

## ไฟล์
- `server.js` — Express API
- `package.json` — dependencies และ start command

## Deploy บน Render
1. Push โฟลเดอร์นี้เข้า GitHub repository `ai-seller-pro` ในโฟลเดอร์ชื่อ `backend`
2. Render > New > Web Service > เลือก repository เดิม
3. Root Directory: `backend`
4. Runtime: Node
5. Build Command: `npm install`
6. Start Command: `npm start`
7. เลือก Free เพื่อทดสอบ

## Environment Variables ใน Render
- `GEMINI_API_KEY` = API key จาก Google AI Studio (ห้ามใส่ใน GitHub หรือหน้าเว็บ)
- `GEMINI_MODEL` = `gemini-3.8-flash`
- `FRONTEND_ORIGIN` = URL GitHub Pages ของแอป เช่น `https://sitthidech22.github.io`

## ทดสอบ
เปิด `https://ชื่อ-service.onrender.com/health`
ควรได้ JSON ที่มี `status: "ok"` และ `aiConfigured: true` หลังใส่ API key

## Generate script
POST `/api/generate-script` ด้วย JSON:
{
  "productName": "เครื่องปั่นพกพา",
  "productDetails": "พกพาสะดวก ชาร์จ USB",
  "style": "รีวิวจริงใจ",
  "duration": 30
}

ข้อควรทราบ:
- API key ต้องเก็บเป็น Environment Variable บน Render เท่านั้น
- โควตาฟรีของ Gemini ขึ้นกับสิทธิ์และข้อจำกัดของบัญชี/โมเดล
- Render Free Web Service จะ sleep เมื่อไม่มีการใช้งาน และอาจใช้เวลาปลุกประมาณหนึ่งนาที
- นี่เป็น API สำหรับสร้างสคริปต์เท่านั้น ยังไม่สร้างวิดีโอหรือโพสต์ TikTok
