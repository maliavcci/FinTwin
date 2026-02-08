import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import { StackNavigationProp } from "@react-navigation/stack";
import { User, Lock, ChevronRight } from "lucide-react-native";
import { RootStackParamList } from "../navigation/AppNavigator";
import { apiService } from "../api/api";
import { LoginRequest } from "../models/apiModels";

const GARANTI_GREEN = "#009639";

type LoginScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Login"
>;

interface Props {
  navigation: LoginScreenNavigationProp;
}

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [tcNo, setTcNo] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const handleLogin = async () => {
    if (tcNo.length !== 11 || password === "") {
      Alert.alert("Hata", "Lütfen bilgilerinizi eksiksiz girin.");
      return;
    }

    const loginData: LoginRequest = {
      tc_no: tcNo,
      sifre: password,
    };

    try {
      const result = await apiService.login(loginData);

      if (result.status === "success" && result.user) {
        navigation.navigate("Dashboard", {
          tcNo: tcNo,
          fullName: result.user.fullName,
        });
      } else {
        Alert.alert(
          "Giriş Başarısız",
          result.detail || "T.C. No veya şifre hatalı!",
        );
      }
    } catch (error: any) {
      console.error("Giriş Hatası:", error);
      if (error.message === "Network request failed") {
        Alert.alert(
          "Bağlantı Hatası",
          "Sunucuya ulaşılamadı. IP adresini kontrol edin.",
        );
      } else {
        Alert.alert("Hata", "Beklenmedik bir sorun oluştu.");
      }
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inner}>
            {/* 🍀 KURUMSAL LOGO */}
            <View style={styles.headerArea}>
              <View style={styles.logoCircle}>
                <Image
                  source={require("../../assets/GarantiSimge.png")}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.brandName}>Garanti BBVA</Text>
              <View style={styles.brandDivider} />
              <Text style={styles.appName}>FinTwin</Text>
              <Text style={styles.slogan}>Dijital Bankacılığın Geleceği</Text>
            </View>

            {/* FORM ALANI */}
            <View style={styles.formArea}>
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>T.C. Kimlik / Müşteri Numarası</Text>
                <View style={styles.inputContainer}>
                  <User color={GARANTI_GREEN} size={20} style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="11 Haneli T.C. No"
                    keyboardType="numeric"
                    maxLength={11}
                    value={tcNo}
                    onChangeText={setTcNo}
                  />
                </View>
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Mobil Şifre</Text>
                <View style={styles.inputContainer}>
                  <Lock color={GARANTI_GREEN} size={20} style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Şifreniz"
                    keyboardType="numeric"
                    secureTextEntry
                    maxLength={6}
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
              >
                <Text style={styles.loginButtonText}>Giriş</Text>
                <ChevronRight color="#fff" size={24} />
              </TouchableOpacity>
            </View>

            <View style={styles.footerActions}>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={styles.noAccountText}>
                  Henüz hesabınız yok mu?{" "}
                  <Text style={styles.registerText}>Kayıt Ol</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  inner: { paddingHorizontal: 30, paddingVertical: 20 },
  headerArea: { alignItems: "center", marginBottom: 30 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  logoImage: { width: 50, height: 50 },
  brandName: { fontSize: 28, fontWeight: "800", color: GARANTI_GREEN },
  brandDivider: {
    height: 3,
    width: 30,
    backgroundColor: GARANTI_GREEN,
    marginVertical: 5,
  },
  appName: { fontSize: 22, color: "#333", fontWeight: "300" },
  slogan: { fontSize: 12, color: "#999", marginTop: 4 },
  formArea: { width: "100%" },
  inputWrapper: { marginBottom: 15 },
  label: { fontSize: 13, color: "#333", fontWeight: "600", marginBottom: 5 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#eee",
  },
  icon: { marginRight: 10 },
  input: { flex: 1, height: 52, fontSize: 16 },
  loginButton: {
    backgroundColor: GARANTI_GREEN,
    height: 55,
    borderRadius: 28,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginRight: 5,
  },
  footerActions: { marginTop: 25, alignItems: "center" },
  noAccountText: { color: "#666", fontSize: 15 },
  registerText: {
    color: GARANTI_GREEN,
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});

export default LoginScreen;
