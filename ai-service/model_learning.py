import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

# Sabitler
categories = ['Market', 'Ulaşım', 'Dışarıda Yemek', 'Kira/Faturalar', 'Lüks/Hobi', 'Kahve']
moods = ['İhtiyaç', 'Sosyalleşme', 'Stresli', 'Anlık İstek', 'Rutin']

def generate_financial_data(days=30):
    data = []
    start_date = datetime.now() - timedelta(days=days)
    
    for i in range(days * 3):  # Günde ortalama 3 işlem
        date = start_date + timedelta(days=random.randint(0, days-1), hours=random.randint(8, 22))
        category = random.choice(categories)
        
        # Basit bir mantık: Lüks harcamalar genelde "Anlık İstek" veya "Stresli" modda olur
        if category == 'Lüks/Hobi' or category == 'Kahve':
            mood = random.choice(['Anlık İstek', 'Stresli', 'Sosyalleşme'])
            amount = round(random.uniform(50, 500), 2)
        else:
            mood = random.choice(['İhtiyaç', 'Rutin'])
            amount = round(random.uniform(100, 2000), 2)
            
        data.append([date, category, amount, mood])
    
    df = pd.DataFrame(data, columns=['Tarih', 'Kategori', 'Miktar', 'Psikolojik_Tetikleyici'])
    return df.sort_values(by='Tarih')

# Veriyi oluştur ve kaydet
df = generate_financial_data(30)
df.to_csv('finansal_dna.csv', index=False)
print("Dijital İkiz için ham veri seti oluşturuldu!")