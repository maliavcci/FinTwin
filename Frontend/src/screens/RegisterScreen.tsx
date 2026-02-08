import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { ChevronLeft } from "lucide-react-native";
import { RootStackParamList } from "../navigation/AppNavigator";
import { apiService } from "../api/api"; // Merkezi API servisimiz
import { RegisterRequest } from "../models/apiModels"; // Modelimiz

const GARANTI_GREEN = "#009639";

type RegisterScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Register"
>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [tcNo, setTcNo] = useState<string>("");
  const [fullName, setFullName] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleRegister = async () => {
    // 1. Validasyon Kontrolü
    if (tcNo.length !== 11 || fullName.trim() === "" || password.length < 4) {
      Alert.alert(
        "Hata",
        "Lütfen bilgilerinizi (11 hane TC ve min. 4 hane şifre) kontrol edin.",
      );
      return;
    }

    // 2. Modelimizi Hazırlıyoruz (DTO Mantığı)
    const requestData: RegisterRequest = {
      tc_no: tcNo,
      ad_soyad: fullName,
      sifre: password,
    };

    try {
      // 🚀 API Servisini Çağırıyoruz
      const result = await apiService.register(requestData);

      if (result.status === "success") {
        Alert.alert(
          "Başarılı",
          "Garanti BBVA FinTwin dünyasına hoş geldiniz!",
          [{ text: "Giriş Yap", onPress: () => navigation.navigate("Login") }],
        );
      } else {
        Alert.alert("Hata", result.detail || "Kayıt işlemi başarısız oldu.");
      }
    } catch (error) {
      console.error("Kayıt Hatası:", error);
      Alert.alert(
        "Bağlantı Hatası",
        "Backend sunucusuna ulaşılamadı. Lütfen api.ts içindeki IP adresini kontrol edin.",
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Üst Header ve Yuvarlak Logo */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <ChevronLeft color={GARANTI_GREEN} size={30} />
            </TouchableOpacity>

            <View style={styles.logoRow}>
              <View style={styles.logoCircle}>
                <Image
                  source={require("../../assets/GarantiSimge.png")}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.titleContainer}>
                <Text style={styles.titleText}>Müşterimiz Ol</Text>
                <Text style={styles.subtitleText}>
                  Dijital İkizini Hemen Oluştur
                </Text>
              </View>
            </View>
          </View>

          {/* Form Giriş Alanları */}
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>T.C. Kimlik Numarası</Text>
              <TextInput
                style={styles.textInput}
                placeholder="11 Haneli"
                keyboardType="numeric"
                maxLength={11}
                value={tcNo}
                onChangeText={setTcNo}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Ad Soyad</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Adınız ve Soyadınız"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mobil Şifre Belirleyin</Text>
              <TextInput
                style={styles.textInput}
                placeholder="6 Haneli (Sadece Rakam)"
                keyboardType="numeric"
                secureTextEntry
                maxLength={6}
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleRegister}
            >
              <Text style={styles.submitButtonText}>Kaydı Tamamla</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { flexGrow: 1, paddingBottom: 30 },
  header: { paddingHorizontal: 25, paddingTop: 20 },
  backButton: { marginLeft: -10, marginBottom: 15 },
  logoRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  logoCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  logoImage: { width: 40, height: 40 },
  titleContainer: { marginLeft: 15 },
  titleText: { fontSize: 26, fontWeight: "bold", color: GARANTI_GREEN },
  subtitleText: { fontSize: 14, color: "#666" },
  form: { paddingHorizontal: 25 },
  inputGroup: { marginBottom: 18 },
  inputLabel: {
    fontSize: 13,
    color: "#333",
    marginBottom: 8,
    fontWeight: "700",
  },
  textInput: {
    backgroundColor: "#f2f2f2",
    height: 54,
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    fontSize: 16,
    color: "#333",
  },
  submitButton: {
    backgroundColor: GARANTI_GREEN,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    elevation: 4,
  },
  submitButtonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
});

export default RegisterScreen;
