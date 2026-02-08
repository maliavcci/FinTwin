import pandas as pd

def temiz_veri_getir(dosya_yolu='finansal_dna.csv'):
    # 1. ADIM: Doğru encoding ile dosyayı oku
    try:
        # Excel veya Notepad kaynaklı UTF-8 bozulmalarını önlemek için 'utf-8-sig'
        df = pd.read_csv(dosya_yolu, encoding='utf-8-sig')
    except UnicodeDecodeError:
        # Alternatif olarak Türkçe karakter desteği (ANSI/Latin5)
        df = pd.read_csv(dosya_yolu, encoding='iso-8859-9')

    # 2. ADIM: Karakter haritası ile temizlik (Görseldeki bozulmalar için)
    karakter_haritasi = {
        'ÅŸ': 'ş', 'Ä±': 'ı', 'Ä°': 'İ', 'Ã¼': 'ü', 'Ã¶': 'ö', 
        'Ã§': 'ç', 'ÄŸ': 'ğ', 'Â±': 'ı', 'Ä±': 'i', 'Å': 'Ş'
    }

    # Temizlenecek kolonları seç
    temizlenecek_kolonlar = ['Kategori', 'Psikolojik_Tetikleyici']

    for kolon in temizlenecek_kolonlar:
        if kolon in df.columns:
            for bozuk, duzgun in karakter_haritasi.items():
                df[kolon] = df[kolon].astype(str).str.replace(bozuk, duzgun)

    # 3. ADIM: Sayısal verileri kontrol et (Virgül/Nokta ayrımı gerekirse)
    if df['Miktar'].dtype == object:
        df['Miktar'] = df['Miktar'].str.replace(',', '.').astype(float)
    
    return df

# --- KULLANIM VE ANALİZ ---

df_temiz = temiz_veri_getir()

# Verinin son halini ekrana bas
print("--- TEMİZLENMİŞ VERİ SETİ ---")
print(df_temiz.head(20))

# Basit bir "Dijital İkiz" tasarruf hesaplaması
gercek_toplam = df_temiz['Miktar'].sum()
stresli_harcamalar = df_temiz[df_temiz['Psikolojik_Tetikleyici'].isin(['Stresli', 'Anlık İstek'])]['Miktar'].sum()

# İkiz bu harcamaların %80'ini tasarruf ettirsin
tasarruf_potansiyeli = stresli_harcamalar * 0.80

print(f"\nToplam Harcama: {gercek_toplam:,.2f} TL")
print(f"Dijital İkiz Tasarrufu: {tasarruf_potansiyeli:,.2f} TL")

# Temizlenmiş veriyi yeni bir dosya olarak kaydet (Sunumda kullanmak için)
df_temiz.to_csv('finansal_dna_temiz.csv', index=False, encoding='utf-8-sig')