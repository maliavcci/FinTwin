import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { apiService } from "../api/api";
import {
  PlusCircle,
  MessageCircle,
  Send,
  X,
  Wallet,
  Brain,
} from "lucide-react-native";

const GARANTI_GREEN = "#009639";

const DashboardScreen: React.FC<any> = ({ route }) => {
  const { tcNo } = route.params;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isChatVisible, setChatVisible] = useState(false);

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Market");
  const [mood, setMood] = useState("İhtiyaç");

  const [question, setQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const refreshData = async () => {
    try {
      const result = await apiService.getDashboard(tcNo);
      setData(result);
    } catch (error) {
      console.log("Hata:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, [tcNo]);

  const handleAddExpense = async () => {
    if (!amount) {
      Alert.alert("Hata", "Lütfen bir miktar girin.");
      return;
    }
    const res = await apiService.addExpense({
      tc_no: tcNo,
      miktar: parseFloat(amount),
      kategori: category,
      aciklama: mood,
    });

    if (res.status === "success") {
      Alert.alert("Başarılı", "Harcama kaydedildi.");
      setAmount("");
      refreshData();
    }
  };

  const handleAskAI = async () => {
    if (!question) return;
    setAiLoading(true);
    const res = await apiService.askAI(tcNo, question);
    setAiResponse(res.answer);
    setAiLoading(false);
  };

  if (loading)
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={GARANTI_GREEN} />
      </View>
    );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ÜST BİLGİ KARTI */}
        <View style={styles.header}>
          <Text style={styles.welcome}>FinTwin İkiziniz,</Text>
          <Text style={styles.userName}>{data?.fullName}</Text>
        </View>

        <View style={styles.mainCard}>
          <View style={styles.cardHeader}>
            <Wallet color="#fff" size={20} />
            <Text style={styles.cardTitle}>Toplam Harcama</Text>
          </View>
          <Text style={styles.amountText}>
            ₺{data?.totalExpense?.toLocaleString("tr-TR")}
          </Text>
          <View style={styles.twinBadge}>
            <Brain color="#fff" size={16} />
            <Text style={styles.twinBadgeText} numberOfLines={1}>
              {" "}
              {data?.twinMessage}
            </Text>
          </View>
        </View>

        {/* DÜZENLENMİŞ HARCAMA FORMU */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yeni Harcama Ekle</Text>
          <View style={styles.formCard}>
            {/* Tutar Girişi */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tutar</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00 TL"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
              />
            </View>

            {/* Kategori Seçimi */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kategori</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={category}
                  onValueChange={(itemValue) => setCategory(itemValue)}
                  style={styles.picker}
                  mode="dropdown"
                >
                  <Picker.Item label="Market" value="Market" />
                  <Picker.Item label="Kira/Faturalar" value="Kira/Faturalar" />
                  <Picker.Item label="Dışarıda Yemek" value="Dışarıda Yemek" />
                  <Picker.Item label="Ulaşım" value="Ulaşım" />
                  <Picker.Item label="Lüks/Hobi" value="Lüks/Hobi" />
                </Picker>
              </View>
            </View>

            {/* Psikolojik Mod Seçimi */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Psikolojik Mod</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={mood}
                  onValueChange={(itemValue) => setMood(itemValue)}
                  style={styles.picker}
                  mode="dropdown"
                >
                  <Picker.Item label="İhtiyaç" value="İhtiyaç" />
                  <Picker.Item label="Rutin" value="Rutin" />
                  <Picker.Item label="Sosyalleşme" value="Sosyalleşme" />
                </Picker>
              </View>
            </View>

            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddExpense}
            >
              <PlusCircle color="#fff" size={20} />
              <Text style={styles.addButtonText}>Harcamayı Kaydet</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* FAB VE MODAL AYNI KALDI */}
      <TouchableOpacity style={styles.fab} onPress={() => setChatVisible(true)}>
        <MessageCircle color="#fff" size={30} />
      </TouchableOpacity>

      <Modal visible={isChatVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>İkizine Danış</Text>
              <TouchableOpacity onPress={() => setChatVisible(false)}>
                <X color="#333" size={24} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.chatArea}>
              {aiResponse ? (
                <View style={styles.aiBubble}>
                  <Text style={styles.aiBubbleText}>{aiResponse}</Text>
                </View>
              ) : (
                <Text style={styles.chatPlaceholder}>
                  Finansal geleceğin hakkında bir soru sor...
                </Text>
              )}
            </ScrollView>
            <View style={styles.chatInputContainer}>
              <TextInput
                style={styles.chatInput}
                placeholder="Soru sor..."
                value={question}
                onChangeText={setQuestion}
              />
              <TouchableOpacity style={styles.sendButton} onPress={handleAskAI}>
                {aiLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Send color="#fff" size={20} />
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8f9fa" },
  scrollContent: { paddingBottom: 100 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    padding: 30,
    backgroundColor: GARANTI_GREEN,
    borderBottomLeftRadius: 35,
    borderBottomRightRadius: 35,
  },
  welcome: { color: "rgba(255,255,255,0.7)", fontSize: 14 },
  userName: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  mainCard: {
    margin: 20,
    padding: 25,
    backgroundColor: GARANTI_GREEN,
    borderRadius: 25,
    elevation: 8,
    marginTop: -20,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  cardTitle: { color: "#fff", fontSize: 16, marginLeft: 10 },
  amountText: { fontSize: 36, fontWeight: "800", color: "#fff" },
  twinBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    padding: 10,
    borderRadius: 12,
    marginTop: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  twinBadgeText: { color: "#fff", fontSize: 12, fontStyle: "italic" },
  section: { paddingHorizontal: 20, marginTop: 10 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  formCard: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 24,
    elevation: 4,
  },
  inputGroup: { marginBottom: 15 },
  label: {
    fontSize: 13,
    color: "#666",
    marginBottom: 5,
    fontWeight: "600",
    marginLeft: 4,
  },
  input: {
    backgroundColor: "#f8f9fa",
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#eee",
    fontSize: 16,
  },

  // Picker Yerleşimi İçin Kritik Düzenleme
  pickerWrapper: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    height: 50,
    justifyContent: "center",
  },
  picker: {
    width: "100%",
    height: 50,
    ...Platform.select({
      ios: { marginTop: -5 }, // iOS için ince ayar
    }),
  },

  addButton: {
    backgroundColor: GARANTI_GREEN,
    height: 55,
    borderRadius: 18,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 10,
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: GARANTI_GREEN,
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: "75%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold" },
  chatArea: { flex: 1 },
  chatPlaceholder: { textAlign: "center", color: "#ccc", marginTop: 40 },
  aiBubble: {
    backgroundColor: "#f0f4f0",
    padding: 15,
    borderRadius: 15,
    borderTopLeftRadius: 2,
  },
  aiBubbleText: { lineHeight: 22, color: "#333" },
  chatInputContainer: {
    flexDirection: "row",
    marginTop: 20,
    alignItems: "center",
  },
  chatInput: {
    flex: 1,
    backgroundColor: "#f0f2f5",
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: GARANTI_GREEN,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default DashboardScreen;
