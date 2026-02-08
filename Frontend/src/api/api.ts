import { RegisterRequest, LoginRequest, ApiResponse } from '../models/apiModels';

// Kendi bilgisayarının IPv4 adresini buraya yaz (CMD -> ipconfig)
const BASE_URL = 'http://IPV4_ADRESIN:8000'; 

export const apiService = {
  // 📝 Kullanıcı Kayıt
  register: async (data: RegisterRequest): Promise<ApiResponse> => {
    try {
      const response = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.error("API Register Hatası:", error);
      throw error;
    }
  },

  // 🔑 Kullanıcı Giriş
  login: async (data: LoginRequest): Promise<ApiResponse> => {
    try {
      const response = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.error("API Login Hatası:", error);
      throw error;
    }
  },

  // 📊 Dashboard Verilerini Getir
  getDashboard: async (tc_no: string) => {
    try {
      const response = await fetch(`${BASE_URL}/dashboard/${tc_no}`);
      return await response.json();
    } catch (error) {
      console.error("Dashboard Veri Hatası:", error);
      throw error;
    }
  },

  // 💰 Yeni Harcama Ekle
  addExpense: async (data: { tc_no: string; miktar: number; kategori: string; aciklama: string }) => {
    try {
      const response = await fetch(`${BASE_URL}/add-expense`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await response.json();
    } catch (error) {
      console.error("Harcama Ekleme Hatası:", error);
      throw error;
    }
  },

  // 🤖 AI Asistana Soru Sor (Gemini Entegrasyonu)
  askAI: async (tc_no: string, soru: string) => {
    try {
      const response = await fetch(`${BASE_URL}/ask-ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tc_no, soru }),
      });
      return await response.json();
    } catch (error) {
      console.error("AI Bağlantı Hatası:", error);
      throw error;
    }
  }
};