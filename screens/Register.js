import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const BASE_URL = "https://expobackend-ykn9.onrender.com";

/* ================= ALERT HELPER ================= */
const showAlert = (title, message) => {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

export default function Register({ navigation }) {
  /* ================= STATE ================= */
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState(false);

  const [email, setEmail] = useState("");
  const [emailValid, setEmailValid] = useState(true);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    special: false,
  });

  /* ================= VALIDATION ================= */
  const validateName = (text) => {
    setName(text);
    setNameError(text.trim().length === 0);
  };

  const validateEmail = (text) => {
    setEmail(text);
    setEmailValid(/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(text));
  };

  const validatePassword = (text) => {
    setPassword(text);
    setPasswordChecks({
      length: text.length >= 6,
      uppercase: /[A-Z]/.test(text),
      lowercase: /[a-z]/.test(text),
      special: /[^A-Za-z0-9]/.test(text),
    });
  };

  const isPasswordValid = Object.values(passwordChecks).every(Boolean);

  /* ================= PASSWORD STRENGTH ================= */
  const getPasswordStrength = () => {
    const score = Object.values(passwordChecks).filter(Boolean).length;

    if (score <= 1)
      return { label: "Weak", color: "#E74C3C", width: "33%" };
    if (score === 2 || score === 3)
      return { label: "Medium", color: "#F39C12", width: "66%" };

    return { label: "Strong", color: "#2ECC71", width: "100%" };
  };

  const passwordStrength = getPasswordStrength();

  /* ================= REGISTER ================= */
  const handleRegister = async () => {
    if (!name.trim()) {
      setNameError(true);
      showAlert("Validation Error", "Full name is required");
      return;
    }

    if (!emailValid) {
      showAlert("Invalid Email", "Enter a valid Gmail address");
      return;
    }

    if (!isPasswordValid) {
      showAlert(
        "Weak Password",
        "Password must contain uppercase, lowercase, special character and be at least 6 characters"
      );
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        showAlert("Registration Failed", data.message || "Try again later");
        return;
      }

      showAlert("Success 🎉", "Account created successfully");
      navigation.replace("Login");
    } catch (err) {
      showAlert("Server Error", "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={["#1E8E3E", "#2ECC71"]}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Create Account</Text>
        <Text style={styles.headerSubtitle}>Eco-friendly journey 🌱</Text>
      </LinearGradient>

      <View style={styles.card}>
        {/* NAME */}
        <Text style={styles.label}>Full Name *</Text>
        <TextInput
          style={[styles.input, nameError && styles.errorBorder]}
          placeholder="Enter your full name"
          value={name}
          onChangeText={validateName}
        />
        {nameError && <ErrorBox message="Full name is required" />}

        {/* EMAIL */}
        <Text style={styles.label}>Gmail Address *</Text>
        <TextInput
          style={[styles.input, !emailValid && styles.errorBorder]}
          placeholder="example@gmail.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={validateEmail}
        />
        {!emailValid && (
          <ErrorBox message="Please enter a valid Gmail address" />
        )}

        {/* PASSWORD */}
        <Text style={styles.label}>Password *</Text>
        <View style={styles.passwordWrapper}>
          <TextInput
            style={styles.passwordInput}
            secureTextEntry={!showPassword}
            placeholder="Enter strong password"
            value={password}
            onChangeText={validatePassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={22}
              color="#666"
            />
          </TouchableOpacity>
        </View>

        {/* STRENGTH BAR */}
        {/* <View style={styles.strengthContainer}>
          <View style={styles.strengthTrack}>
            <View
              style={[
                styles.strengthFill,
                {
                  width: passwordStrength.width,
                  backgroundColor: passwordStrength.color,
                },
              ]}
            />
          </View>
          <Text
            style={[
              styles.strengthLabel,
              { color: passwordStrength.color },
            ]}
          >
            {passwordStrength.label} Password
          </Text>
        </View> */}

        {/* RULES */}
        <View style={styles.rulesBox}>
          <Rule text="Minimum 6 characters" valid={passwordChecks.length} />
          <Rule text="One uppercase letter" valid={passwordChecks.uppercase} />
          <Rule text="One lowercase letter" valid={passwordChecks.lowercase} />
          <Rule text="One special character" valid={passwordChecks.special} />
        </View>

        {/* REGISTER BUTTON */}
        <TouchableOpacity
          style={[
            styles.registerBtn,
            (!isPasswordValid || !emailValid || loading) && { opacity: 0.6 },
          ]}
          disabled={!isPasswordValid || !emailValid || loading}
          onPress={handleRegister}
        >
          <Text style={styles.registerText}>
            {loading ? "Registering..." : "REGISTER"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.loginLink}>
            Already have an account? Login
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ================= COMPONENTS ================= */
const Rule = ({ text, valid }) => (
  <View style={styles.ruleItem}>
    <Ionicons
      name={valid ? "checkmark-circle" : "ellipse-outline"}
      size={16}
      color={valid ? "#2ECC71" : "#BDC3C7"}
    />
    <Text style={styles.ruleText}>{text}</Text>
  </View>
);

const ErrorBox = ({ message }) => (
  <View style={styles.errorBox}>
    <Ionicons name="alert-circle" size={16} color="#E74C3C" />
    <Text style={styles.errorText}>{message}</Text>
  </View>
);

/* ================= STYLES ================= */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F5F7" },

  header: {
    paddingTop: 70,
    paddingBottom: 45,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backBtn: { position: "absolute", top: 58, left: 20 },
  headerTitle: { fontSize: 30, fontWeight: "800", color: "#fff" },
  headerSubtitle: { fontSize: 15, color: "#E9F7EF", marginTop: 6 },

  card: {
    backgroundColor: "#fff",
    margin: 18,
    marginTop: -25,
    borderRadius: 22,
    padding: 24,
    elevation: 6,
  },

  label: { fontSize: 13, fontWeight: "600", color: "#34495E", marginBottom: 6 },

  input: {
    backgroundColor: "#F8FAFB",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E3E8ED",
    marginBottom: 6,
    color: "#2C3E50",
  },

  errorBorder: { borderColor: "#E74C3C" },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FDECEA",
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  errorText: { marginLeft: 6, fontSize: 12, color: "#E74C3C" },

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFB",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E3E8ED",
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  passwordInput: { flex: 1, paddingVertical: 14, color: "#2C3E50" },

  strengthContainer: { marginBottom: 12 },
  strengthTrack: {
    height: 6,
    backgroundColor: "#E6ECF1",
    borderRadius: 6,
    overflow: "hidden",
  },
  strengthFill: { height: "100%" },
  strengthLabel: { marginTop: 6, fontSize: 12, fontWeight: "600" },

  rulesBox: {
    backgroundColor: "#F9FBFC",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E6ECF1",
  },
  ruleItem: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  ruleText: { marginLeft: 8, fontSize: 13, color: "#7F8C8D" },

  registerBtn: {
    backgroundColor: "#1E8E3E",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },
  registerText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  loginLink: {
    textAlign: "center",
    marginTop: 18,
    fontSize: 14,
    fontWeight: "600",
    color: "#1E8E3E",
  },
});
