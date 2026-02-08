export interface RegisterRequest {
  tc_no: string;
  ad_soyad: string;
  sifre: string;
}

export interface LoginRequest {
  tc_no: string;
  sifre: string;
}

export interface ApiResponse {
  status: string;
  message?: string;
  detail?: string;
  // TypeScript hatasını çözen kısım:
  user?: {
    fullName: string;
  };
  data?: any;
}