from google import genai
import pandas as pd
import os

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def gercek_ai_asistan(soru):
    try:
        df = pd.read_csv("finansal_dna.csv")

        toplam = df["Miktar"].sum()
        kategori = df.groupby("Kategori")["Miktar"].sum().idxmax()

        prompt = f"""
Sen bir Finansal Dijital İkizsin.

Son 30 gün verisi:
- Toplam harcama: {toplam:.2f} TL
- En çok harcanan kategori: {kategori}

Kullanıcı sorusu:
{soru}

Rakamlara dayanarak net, mantıklı ve uyarıcı cevap ver.
"""

        response = client.models.generate_content(
            model="models/gemini-2.5-flash",
            contents=prompt
        )

        return response.text

    except Exception as e:
        return f"Hata oluştu: {e}"


if __name__ == "__main__":
    soru = "Şu an 30 bin TL'lik bir bilgisayar alsam finansal geleceğim nasıl etkilenir?"
    print("Soru:", soru)
    print("Cevap:", gercek_ai_asistan(soru))
