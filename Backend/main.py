from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import psycopg2
from fastapi.middleware.cors import CORSMiddleware
from google import genai
import uvicorn

app = FastAPI()

# 🍀 CORS AYARI (Mobil cihazın bağlanabilmesi için)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 🔑 YAPILANDIRMA
# Gemini API Key'ini buraya yapıştır
GEMINI_API_KEY = "GEMINI_API_KEYIN"
client = genai.Client(api_key=GEMINI_API_KEY)

DB_PARAMS = {
    "database": "FinTwinDB",
    "user": "postgres",
    "password": "SİFREN",
    "host": "127.0.0.1",
    "port": "5432"
}

# -------------------- MODELLER (DTOs) --------------------

class UserRegister(BaseModel):
    tc_no: str
    ad_soyad: str
    sifre: str

class UserLogin(BaseModel):
    tc_no: str
    sifre: str

class ExpenseCreate(BaseModel):
    tc_no: str
    miktar: float
    kategori: str
    aciklama: str

class AIRequest(BaseModel):
    tc_no: str
    soru: str

# -------------------- REGISTER --------------------

@app.post("/register")
async def register_user(user: UserRegister):
    try:
        conn = psycopg2.connect(**DB_PARAMS)
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO users (tc_no, ad_soyad, sifre_hash) VALUES (%s, %s, %s)",
            (user.tc_no, user.ad_soyad, user.sifre)
        )
        conn.commit()
        cur.close()
        conn.close()
        return {"status": "success", "message": "Kullanıcı kaydedildi"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# -------------------- LOGIN --------------------

@app.post("/login")
async def login_user(user: UserLogin):
    try:
        conn = psycopg2.connect(**DB_PARAMS)
        cur = conn.cursor()
        cur.execute(
            "SELECT id, ad_soyad FROM users WHERE tc_no = %s AND sifre_hash = %s",
            (user.tc_no, user.sifre)
        )
        result = cur.fetchone()
        cur.close()
        conn.close()

        if not result:
            raise HTTPException(status_code=401, detail="T.C. No veya şifre hatalı")

        return {
            "status": "success",
            "user": {"userId": result[0], "fullName": result[1]}
        }
    except HTTPException: raise
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

# -------------------- DASHBOARD VERİ ÇEKME --------------------

@app.get("/dashboard/{tc_no}")
async def get_dashboard(tc_no: str):
    try:
        conn = psycopg2.connect(**DB_PARAMS)
        cur = conn.cursor()

        # Kullanıcı ve Toplam Harcama Sorgusu
        cur.execute("""
            SELECT u.ad_soyad, COALESCE(SUM(e.miktar), 0)
            FROM users u
            LEFT JOIN expenses e ON u.id = e.user_id
            WHERE u.tc_no = %s
            GROUP BY u.ad_soyad
        """, (tc_no,))
        
        result = cur.fetchone()
        cur.close()
        conn.close()

        if not result:
            raise HTTPException(status_code=404, detail="Kullanıcı bulunamadı")

        full_name = result[0]
        total = float(result[1])

        return {
            "fullName": full_name,
            "totalExpense": total,
            "twinMessage": f"Sayın {full_name.split()[0]}, harcamalarınız dijital ikizinizden sapma gösteriyor."
        }
    except Exception as e:
        return {"fullName": "Hata", "totalExpense": 0, "twinMessage": str(e)}

# -------------------- HARCAMA EKLEME --------------------

@app.post("/add-expense")
async def add_expense(expense: ExpenseCreate):
    try:
        conn = psycopg2.connect(**DB_PARAMS)
        cur = conn.cursor()
        
        cur.execute("SELECT id FROM users WHERE tc_no = %s", (expense.tc_no,))
        user_id = cur.fetchone()[0]
        
        cur.execute(
            "INSERT INTO expenses (user_id, miktar, kategori, aciklama) VALUES (%s, %s, %s, %s)",
            (user_id, expense.miktar, expense.kategori, expense.aciklama)
        )
        
        conn.commit()
        cur.close()
        conn.close()
        return {"status": "success", "message": "Harcama eklendi"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# -------------------- AI ASİSTAN (GEMINI ENTEGRASYONU) --------------------

@app.post("/ask-ai")
async def ask_ai(request: AIRequest):
    try:
        conn = psycopg2.connect(**DB_PARAMS)
        cur = conn.cursor()
        
        # Kullanıcının harcama dökümünü al
        cur.execute("""
            SELECT kategori, SUM(miktar) 
            FROM expenses 
            JOIN users ON expenses.user_id = users.id 
            WHERE users.tc_no = %s 
            GROUP BY kategori
        """, (request.tc_no,))
        rows = cur.fetchall()
        
        summary = "\n".join([f"- {row[0]}: {row[1]} TL" for row in rows])
        total = sum([row[1] for row in rows])
        cur.close()
        conn.close()

        # Gemini Promptu
        prompt = f"""
        Sen bir Garanti BBVA FinTwin (Finansal Dijital İkiz) asistanısın. 
        Kullanıcının gerçek veritabanı verileri şunlar:
        Harcama Özeti:
        {summary if summary else "Henüz harcama yok."}
        Toplam Harcama: {total} TL

        Kullanıcı Sorusu: {request.soru}

        Görevlerin:
        1. Kullanıcının sorusuna eldeki verilere dayanarak finansal tavsiye ver.
        2. Eğer kullanıcı bir şey satın almak istiyorsa, toplam harcamasına bakarak risk analizi yap.
        3. Bir Garanti BBVA asistanı gibi profesyonel ama bir ikiz gibi samimi cevap ver.
        """

        response = client.models.generate_content(
            model="models/gemini-2.5-flash",
            contents=prompt
        )

        return {"status": "success", "answer": response.text}
    except Exception as e:
        return {"status": "error", "answer": f"FinTwin şu an meşgul: {str(e)}"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)