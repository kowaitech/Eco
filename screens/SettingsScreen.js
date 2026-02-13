import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";

const BASE_URL = "https://expobackend-ykn9.onrender.com";

/* ================= TOKEN ================= */
const getToken = async () =>
  Platform.OS === "web"
    ? localStorage.getItem("token")
    : await SecureStore.getItemAsync("token");

const removeToken = async () =>
  Platform.OS === "web"
    ? localStorage.removeItem("token")
    : await SecureStore.deleteItemAsync("token");

export default function ProfileWithEdit({ navigation }) {
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loginType, setLoginType] = useState("");

  const [ecoPoints, setEcoPoints] = useState(0);
  const [activities, setActivities] = useState([]);

  const [checkInCount, setCheckInCount] = useState(0);
  const [nextCheckInAfter, setNextCheckInAfter] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");

  /* ================= LOAD ================= */
  useEffect(() => {
    loadAll();
  }, []);

  /* ================= TIMER ================= */
  useEffect(() => {
    if (!nextCheckInAfter) return;

    const interval = setInterval(() => {
      const diff = nextCheckInAfter - Date.now();
      setTimeLeft(diff > 0 ? diff : 0);
    }, 1000);

    return () => clearInterval(interval);
  }, [nextCheckInAfter]);

  /* ================= LOAD ALL DATA ================= */
  const loadAll = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      if (!token) return navigation.replace("Login");

      // PROFILE
      const me = await fetch(`${BASE_URL}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      setName(me.user.name);
      setEmail(me.user.email);
      setLoginType(me.user.loginType);

      // ECO POINTS
      const points = await fetch(`${BASE_URL}/points`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      setEcoPoints(points.totalPoints || 0);

      // ACTIVITIES (HISTORY)
      const acts = await fetch(`${BASE_URL}/my-activities`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      setActivities(acts || []);

      // CHECK-IN STATUS
      const status = await fetch(`${BASE_URL}/checkin/status`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      setCheckInCount(status.checkInCount || 0);
      setNextCheckInAfter(status.nextCheckInAfter || null);
    } catch {
      Alert.alert("Error", "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  /* ================= CHECK-IN ================= */
  const handleCheckIn = async () => {
    try {
      const token = await getToken();

      const res = await fetch(`${BASE_URL}/checkin`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!res.ok) {
        return Alert.alert("Check-In", data.message);
      }

      setCheckInCount(data.checkInCount);
      setNextCheckInAfter(data.nextCheckInAfter);

      Alert.alert("Success", "Daily check-in recorded 🌱");
      loadAll();
    } catch {
      Alert.alert("Error", "Check-in failed");
    }
  };

  /* ================= UPDATE PROFILE ================= */
  const saveProfile = async () => {
    const token = await getToken();

    const res = await fetch(`${BASE_URL}/profile`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: editName,
        email: editEmail,
      }),
    });

    if (!res.ok) return Alert.alert("Error", "Update failed");

    setName(editName);
    setEmail(editEmail);
    setEditOpen(false);
  };

  /* ================= LOGOUT ================= */
  const logout = async () => {
    await removeToken();
    navigation.reset({ index: 0, routes: [{ name: "First" }] });
  };

  if (loading)
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );

  const formatTime = (ms) => {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <ScrollView style={styles.container}>
      {/* PROFILE */}
      <View style={styles.profileCard}>
        <Ionicons name="person-circle" size={80} color="#2E7D32" />
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{email}</Text>
        <Text style={styles.loginType}>{loginType}</Text>

        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => {
            setEditName(name);
            setEditEmail(email);
            setEditOpen(true);
          }}
        >
          <Text style={styles.editText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* STATS */}
      <View style={styles.statsRow}>
        <Stat label="Eco Points" value={ecoPoints} />
        <Stat label="Activities" value={activities.length} />
        <Stat label="Check-Ins" value={checkInCount} />
      </View>

      {/* CHECK-IN */}
      <View style={styles.checkinCard}>
        <Text style={styles.checkTitle}>Daily Check-In</Text>

        {timeLeft > 0 && (
          <Text style={[styles.timerText,styles.next]}>
            Next check-in in {formatTime(timeLeft)}
          </Text>
        )}

        <TouchableOpacity
          style={[
            styles.checkBtn,
            timeLeft > 0 && styles.checkBtnDisabled,
          ]}
          onPress={handleCheckIn}
          disabled={timeLeft > 0}
        >
          <Text style={styles.checkBtnText}>
            {timeLeft > 0 ? "Checked In" : "Check-In"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* HISTORY */}
      <Text style={styles.section}>Activity History</Text>

      {activities.map((a) => (
        <View key={a._id} style={styles.activityCard}>
          <Text style={styles.actTitle}>{a.title}</Text>
          <Text style={styles.actMeta}>
            {a.category} • Value: {a.value}
          </Text>

          {a.impact?.co2SavedKg && (
            <Text style={styles.actMeta}>
              🌍 CO₂ Saved: {a.impact.co2SavedKg} kg
            </Text>
          )}

          {a.impact?.waterSavedL && (
            <Text style={styles.actMeta}>
              💧 Water Saved: {a.impact.waterSavedL} L
            </Text>
          )}

          <Text style={styles.actPoints}>+{a.pointsEarned} points</Text>
          <Text style={styles.actDate}>
            {new Date(a.createdAt).toLocaleString()}
          </Text>
        </View>
      ))}

      <TouchableOpacity style={styles.logout} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* EDIT MODAL */}
      <Modal visible={editOpen} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalBox}>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Name"
            />
            <TextInput
              style={styles.input}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Email"
              autoCapitalize="none"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={saveProfile}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setEditOpen(false)}>
              <Text style={{ color: "#999", marginTop: 10 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ================= SMALL ================= */
const Stat = ({ label, value }) => (
  <View style={styles.statCard}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F8F5" },
  loader: { flex: 1, justifyContent: "center" },

  profileCard: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 20,
    borderRadius: 22,
    alignItems: "center",
  },

  name: { fontSize: 18, fontWeight: "900", color: "#2E7D32" },
  email: { fontSize: 13, color: "#777" },
  loginType: { fontSize: 12, color: "#555" },

  editBtn: { marginTop: 8 },
  editText: { color: "#2E7D32", fontWeight: "700" },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 12,
  },

  statCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 18,
    width: "30%",
    alignItems: "center",
  },

  statValue: { fontSize: 22, fontWeight: "900", color: "#2E7D32" },
  statLabel: { fontSize: 12, color: "#777" },

  checkinCard: {
    backgroundColor: "#fff",
    margin: 16,
    padding: 20,
    borderRadius: 20,
    alignItems: "center",
  },

  checkTitle: { fontSize: 16, fontWeight: "900", marginBottom: 8 },
  timerText: { fontSize: 12, color: "#777", marginBottom: 10 },

  checkBtn: {
    backgroundColor: "#2E7D32",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 22,
    marginTop: 10, // ✅ spacing fixed
  },

  checkBtnDisabled: { backgroundColor: "#A5D6A7" },
  checkBtnText: { color: "#fff", fontWeight: "800" },

  section: { margin: 16, fontWeight: "900" },

  activityCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 14,
    borderRadius: 16,
  },

  actTitle: { fontWeight: "900", fontSize: 15 },
  actMeta: { fontSize: 12, color: "#555", marginTop: 2 },
  actPoints: { fontWeight: "900", color: "#2E7D32", marginTop: 4 },
  actDate: { fontSize: 11, color: "#999", marginTop: 4 },

  logout: {
    backgroundColor: "#E53935",
    margin: 16,
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },

  logoutText: { color: "#fff", fontWeight: "800" },
 next:{
  color:"red"
 },
  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    width: "85%",
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },

  saveBtn: {
    backgroundColor: "#2E7D32",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  saveText: { color: "#fff", fontWeight: "800" },
});
