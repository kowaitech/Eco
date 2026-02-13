// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   ScrollView,
//   Platform,
//   Alert,
// } from "react-native";

// import { LinearGradient } from "expo-linear-gradient";
// import { Ionicons } from "@expo/vector-icons";

// import * as SecureStore from "expo-secure-store";
// import * as WebBrowser from "expo-web-browser";
// import * as Google from "expo-auth-session/providers/google";
// import * as AuthSession from "expo-auth-session";
// import Constants from "expo-constants";

// import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
// import { auth } from "./firebaseConfig";

// WebBrowser.maybeCompleteAuthSession();

// const BASE_URL = "https://expobackend-ykn9.onrender.com";

// export default function Login({ navigation }) {
//   /* ================= STATE ================= */

//   const [email, setEmail] = useState("");
//   const [emailValid, setEmailValid] = useState(true);

//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);

//   const [loading, setLoading] = useState(false);
//   const [errorMsg, setErrorMsg] = useState("");
//   const [successMsg, setSuccessMsg] = useState("");

//   const [passwordChecks, setPasswordChecks] = useState({
//     length: false,
//     uppercase: false,
//     lowercase: false,
//     number: false,
//     special: false,
//   });

//   const isPasswordValid = Object.values(passwordChecks).every(Boolean);

//   /* ================= GOOGLE AUTH SETUP ================= */



//   const [request, response, promptAsync] = Google.useAuthRequest({
//   androidClientId:
//     "820920057869-eceecmr13p32o6c5p2v57dkvc0dqho93.apps.googleusercontent.com",

//   webClientId:
//        "820920057869-2hfj2lblsjp7lk0ueuij5s22n9vdlq86.apps.googleusercontent.com",

//   responseType: "id_token",
//   scopes: ["profile", "email"],
// });


 


//   /* ================= GOOGLE RESPONSE ================= */

//   useEffect(() => {
//     if (response?.type === "success") {
//       handleGoogleResponse();
//     }
//   }, [response]);

//   const handleGoogleResponse = async () => {
//     try {
//       const idToken =
//         response.authentication?.idToken ||
//         response.params?.id_token;

//       if (!idToken) throw new Error("ID Token missing");

//       const credential = GoogleAuthProvider.credential(idToken);
//       const userCredential = await signInWithCredential(auth, credential);

//       const token = await userCredential.user.getIdToken();

//       if (Platform.OS === "web") {
//         localStorage.setItem("token", token);
//       } else {
//         await SecureStore.setItemAsync("token", token);
//       }

//       handleSuccess("Google Login Successful ✅");
//     } catch (err) {
//       handleError("Google Login Failed ❌");
//     }
//   };

//   /* ================= VALIDATION ================= */

//   const validateEmail = (text) => {
//     setEmail(text);
//     setEmailValid(/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(text));
//   };

//   const validatePassword = (text) => {
//     setPassword(text);
//     setPasswordChecks({
//       length: text.length >= 6,
//       uppercase: /[A-Z]/.test(text),
//       lowercase: /[a-z]/.test(text),
//       number: /[0-9]/.test(text),
//       special: /[^A-Za-z0-9]/.test(text),
//     });
//   };

//   /* ================= HELPERS ================= */

//   const handleSuccess = (msg) => {
//     setSuccessMsg(msg);
//     setErrorMsg("");
//     setTimeout(() => {
//       navigation.replace("MainTabs");
//     }, 1500);
//   };

//   const handleError = (msg) => {
//     setErrorMsg(msg);
//     setSuccessMsg("");
//     Alert.alert("Error", msg);
//   };

//   /* ================= EMAIL LOGIN ================= */

//   const handleLogin = async () => {
//     if (!emailValid) {
//       handleError("Enter valid Gmail address ❌");
//       return;
//     }
//     if (!isPasswordValid) {
//       handleError("Password not strong enough ❌");
//       return;
//     }

//     try {
//       setLoading(true);

//       const res = await fetch(`${BASE_URL}/login`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await res.json();

//       if (res.ok) {
//         if (Platform.OS === "web") {
//           localStorage.setItem("token", data.token);
//         } else {
//           await SecureStore.setItemAsync("token", data.token);
//         }
//         handleSuccess("Login Successful ✅");
//       } else {
//         handleError(data.message || "Login failed ❌");
//       }
//     } catch {
//       handleError("Server error ❌");
//     } finally {
//       setLoading(false);
//     }
//   };

//   /* ================= GOOGLE BUTTON ================= */

//   // const handleGoogleAuth = async () => {
//   //   const isExpoGo = Constants.appOwnership === "expo";
//   //   await promptAsync({ useProxy: isExpoGo });
//   // };
//   const handleGoogleAuth = async () => {
//   await promptAsync();
// };


//   const showGoogleLogin =
//     Platform.OS === "web" || Constants.appOwnership !== "expo";

//   /* ================= UI ================= */

//   return (
//     <ScrollView style={styles.container}>
//       <LinearGradient colors={["#1E8E3E", "#2ECC71"]} style={styles.header}>
//         <Text style={styles.headerTitle}>Welcome Back</Text>
//         <Text style={styles.headerSubtitle}>Login to continue 🌱</Text>
//       </LinearGradient>

//       <View style={styles.card}>
//         <Text style={styles.label}>Gmail Address *</Text>
//         <TextInput
//           style={[styles.input, !emailValid && styles.errorBorder]}
//           placeholder="example@gmail.com"
//           value={email}
//           onChangeText={validateEmail}
//         />

//         <Text style={styles.label}>Password *</Text>
//         <View style={styles.passwordWrapper}>
//           <TextInput
//             style={styles.passwordInput}
//             secureTextEntry={!showPassword}
//             value={password}
//             onChangeText={validatePassword}
//           />
//           <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
//             <Ionicons
//               name={showPassword ? "eye-off" : "eye"}
//               size={22}
//             />
//           </TouchableOpacity>
//         </View>

//         <View style={styles.rulesBox}>
//           <Rule text="Min 6 characters" valid={passwordChecks.length} />
//           <Rule text="Uppercase letter" valid={passwordChecks.uppercase} />
//           <Rule text="Lowercase letter" valid={passwordChecks.lowercase} />
//           <Rule text="Number" valid={passwordChecks.number} />
//           <Rule text="Special symbol" valid={passwordChecks.special} />
//         </View>

//         <TouchableOpacity
//           style={styles.loginBtn}
//           disabled={loading}
//           onPress={handleLogin}
//         >
//           <Text style={styles.loginText}>
//             {loading ? "Logging in..." : "LOGIN"}
//           </Text>
//         </TouchableOpacity>

//         {request && showGoogleLogin && (
//           <TouchableOpacity
//             style={styles.googleBtn}
//             onPress={handleGoogleAuth}
//           >
//             <Ionicons name="logo-google" size={20} color="#DB4437" />
//             <Text style={styles.googleText}>Connect with Google</Text>
//           </TouchableOpacity>
//         )}

//         {/* REGISTER REDIRECT */}
// <View style={styles.registerRow}>
//   <Text style={styles.registerQuestion}>
//     Don't have an account?
//   </Text>
//   <TouchableOpacity onPress={() => navigation.navigate("Register")}>
//     <Text style={styles.registerAction}> Register</Text>
//   </TouchableOpacity>
// </View>

//       </View>
//     </ScrollView>
//   );
// }

// /* ================= RULE COMPONENT ================= */

// const Rule = ({ text, valid }) => (
//   <View style={styles.ruleItem}>
//     <Ionicons
//       name={valid ? "checkmark-circle" : "ellipse-outline"}
//       size={16}
//       color={valid ? "#2ECC71" : "#BDC3C7"}
//     />
//     <Text style={{ marginLeft: 8 }}>{text}</Text>
//   </View>
// );

// /* ================= STYLES ================= */

// // const styles = StyleSheet.create({
// //   container: { flex: 1, backgroundColor: "#F4F6F8" },
// //   header: { padding: 50 },
// //   headerTitle: { fontSize: 28, color: "#fff", fontWeight: "900" },
// //   headerSubtitle: { color: "#EAFBF7" },
// //   card: { backgroundColor: "#fff", margin: 20, padding: 20, borderRadius: 20 },
// //   label: { fontWeight: "700", marginTop: 10 },
// //   input: { borderWidth: 1, borderRadius: 12, padding: 12 },
// //   errorBorder: { borderColor: "#E74C3C" },
// //   passwordWrapper: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     borderWidth: 1,
// //     borderRadius: 12,
// //     paddingHorizontal: 12,
// //   },
// //   passwordInput: { flex: 1 },
// //   rulesBox: { marginVertical: 10 },
// //   ruleItem: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
// //   loginBtn: {
// //     backgroundColor: "#1E8E3E",
// //     padding: 14,
// //     borderRadius: 14,
// //     alignItems: "center",
// //     marginTop: 10,
// //   },
// //   loginText: { color: "#fff", fontWeight: "800" },
// //   googleBtn: {
// //     flexDirection: "row",
// //     justifyContent: "center",
// //     alignItems: "center",
// //     borderWidth: 1,
// //     padding: 14,
// //     borderRadius: 14,
// //     marginTop: 14,
// //   },
// //   googleText: { marginLeft: 10, fontWeight: "600" },
// // });

// const styles = StyleSheet.create({
//   /* ===== CONTAINER ===== */
//   container: {
//     flex: 1,
//     backgroundColor: "#F2F5F7",
//   },
//   /* ===== REGISTER LINK ===== */
// registerRow: {
//   flexDirection: "row",
//   justifyContent: "center",
//   marginTop: 20,
// },

// registerQuestion: {
//   fontSize: 14,
//   color: "#7F8C8D",
// },

// registerAction: {
//   fontSize: 14,
//   fontWeight: "700",
//   color: "#1E8E3E",
// },


//   /* ===== HEADER ===== */
//   header: {
//     paddingTop: 70,
//     paddingBottom: 45,
//     paddingHorizontal: 24,
//     borderBottomLeftRadius: 28,
//     borderBottomRightRadius: 28,
//   },
//   headerTitle: {
//     fontSize: 30,
//     fontWeight: "800",
//     color: "#FFFFFF",
//   },
//   headerSubtitle: {
//     fontSize: 15,
//     color: "#E9F7EF",
//     marginTop: 6,
//   },

//   /* ===== CARD ===== */
//   card: {
//     backgroundColor: "#FFFFFF",
//     margin: 18,
//     marginTop: -25,
//     borderRadius: 22,
//     padding: 24,
//     elevation: 6,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.1,
//     shadowRadius: 8,
//   },

//   /* ===== LABEL ===== */
//   label: {
//     fontSize: 13,
//     fontWeight: "600",
//     marginBottom: 6,
//     color: "#34495E",
//   },

//   /* ===== INPUT ===== */
//   input: {
//     backgroundColor: "#F8FAFB",
//     borderRadius: 14,
//     padding: 14,
//     borderWidth: 1,
//     borderColor: "#E3E8ED",
//     marginBottom: 6,
//     color: "#2C3E50",          // 🔴 FIXES WHITE TEXT ISSUE
//   },

//   errorBorder: {
//     borderColor: "#E74C3C",
//   },

//   helperTextError: {
//     fontSize: 12,
//     color: "#E74C3C",
//     marginBottom: 10,
//     marginLeft: 4,
//   },

//   /* ===== PASSWORD ===== */
//   passwordWrapper: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFB",
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "#E3E8ED",
//     paddingHorizontal: 14,
//     marginBottom: 10,
//   },

//   passwordInput: {
//     flex: 1,
//     paddingVertical: 14,
//     color: "#2C3E50",          // 🔴 FIXES WHITE TEXT ISSUE
//   },

//   /* ===== RULES ===== */
//   rulesBox: {
//     backgroundColor: "#F9FBFC",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "#E6ECF1",
//   },

//   ruleItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 6,
//   },

//   ruleText: {
//     marginLeft: 8,
//     fontSize: 13,
//     color: "#7F8C8D",
//   },

//   ruleTextValid: {
//     color: "#2ECC71",
//     fontWeight: "600",
//   },

//   /* ===== SUCCESS PASSWORD ===== */
//   goodPasswordBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#EAFAF1",
//     padding: 10,
//     borderRadius: 12,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "#D5F5E3",
//   },

//   goodPasswordText: {
//     marginLeft: 8,
//     color: "#27AE60",
//     fontWeight: "700",
//     fontSize: 14,
//   },

//   /* ===== LOGIN BUTTON ===== */
//   loginBtn: {
//     backgroundColor: "#1E8E3E",
//     padding: 16,
//     borderRadius: 16,
//     alignItems: "center",
//     marginTop: 10,
//     elevation: 3,
//   },

//   disabledBtn: {
//     backgroundColor: "#95A5A6",
//     opacity: 0.7,
//   },

//   loginText: {
//     color: "#FFFFFF",
//     fontSize: 16,
//     fontWeight: "700",
//   },

//   /* ===== GOOGLE BUTTON ===== */
//   googleBtn: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#E0E0E0",
//     backgroundColor: "#FFFFFF",
//     padding: 14,
//     borderRadius: 14,
//     marginTop: 14,
//   },

//   googleText: {
//     marginLeft: 10,
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#34495E",
//   },

//   /* ===== LINKS ===== */
//   registerLink: {
//     textAlign: "center",
//     marginTop: 18,
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1E8E3E",
//   },

//   /* ===== NOTIFICATIONS ===== */
//   errorNotification: {
//     backgroundColor: "#E74C3C",
//     marginHorizontal: 20,
//     marginTop: 20,
//     padding: 14,
//     borderRadius: 14,
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   successNotification: {
//     backgroundColor: "#2ECC71",
//     marginHorizontal: 20,
//     marginTop: 20,
//     padding: 14,
//     borderRadius: 14,
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   notificationText: {
//     color: "#FFFFFF",
//     fontWeight: "700",
//     fontSize: 13,
//     marginLeft: 8,
//     flex: 1,
//   },
// });

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  Modal,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import Constants from "expo-constants";

import { WebView } from "react-native-webview";

import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from "./firebaseConfig";

WebBrowser.maybeCompleteAuthSession();

const BASE_URL = "https://expobackend-ykn9.onrender.com";

export default function Login({ navigation }) {
  /* ================= STATE ================= */

  const [email, setEmail] = useState("");
  const [emailValid, setEmailValid] = useState(true);
  const [webViewLoading, setWebViewLoading] = useState(false);


  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [passwordChecks, setPasswordChecks] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  const isPasswordValid = Object.values(passwordChecks).every(Boolean);

  /* ================= WEBVIEW STATE (ADD) ================= */

  const [showWebView, setShowWebView] = useState(false);
  const [webViewUrl, setWebViewUrl] = useState("");

  /* ================= GOOGLE AUTH SETUP (UNCHANGED) ================= */

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId:
      "820920057869-eceecmr13p32o6c5p2v57dkvc0dqho93.apps.googleusercontent.com",
    webClientId:
      "820920057869-2hfj2lblsjp7lk0ueuij5s22n9vdlq86.apps.googleusercontent.com",
    responseType: "id_token",
    scopes: ["profile", "email"],
  });

  /* ================= GOOGLE RESPONSE ================= */

  useEffect(() => {
    if (response?.type === "success") {
      handleGoogleResponse();
    }
  }, [response]);

  const handleGoogleResponse = async () => {
    try {
      const idToken =
        response.authentication?.idToken ||
        response.params?.id_token;

      if (!idToken) throw new Error("ID Token missing");

      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);

      const token = await userCredential.user.getIdToken();

      if (Platform.OS === "web") {
        localStorage.setItem("token", token);
      } else {
        await SecureStore.setItemAsync("token", token);
      }

      handleSuccess("Google Login Successful ✅");
    } catch (err) {
      handleError("Google Login Failed ❌");
    }
  };

  /* ================= WEBVIEW GOOGLE (ANDROID / EXPO GO PATCH) ================= */



  const startWebViewGoogleLogin = () => {
  const clientId =
    "820920057869-2hfj2lblsjp7lk0ueuij5s22n9vdlq86.apps.googleusercontent.com";

  const redirectUri =
    "https://expobackend-ykn9.onrender.com/oauth-callback";

 const oauthUrl =
  `https://accounts.google.com/o/oauth2/v2/auth` +
  `?client_id=${clientId}` +
  `&redirect_uri=${encodeURIComponent(redirectUri)}` +
  `&response_type=id_token` +
  `&scope=openid%20email%20profile` +
  `&prompt=select_account` +
  `&nonce=demo`;


  setWebViewUrl(oauthUrl);
  setWebViewLoading(true);
  setShowWebView(true);
};


  const handleWebViewNavigation = async (navState) => {
    const { url } = navState;

    if (url.includes("id_token=")) {
      const idToken = url.split("id_token=")[1].split("&")[0];

      try {
        const credential = GoogleAuthProvider.credential(idToken);
        const userCredential = await signInWithCredential(auth, credential);

        const token = await userCredential.user.getIdToken();
        await SecureStore.setItemAsync("token", token);

      setTimeout(() => {
        setShowWebView(false);
      }, 500);

     handleSuccess("Google Login Successful ✅");

      } catch (err) {
        setWebViewLoading(false);   
        setShowWebView(false);
        handleError("Google Login Failed ❌");
      }
    }
  };

  /* ================= VALIDATION ================= */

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
      number: /[0-9]/.test(text),
      special: /[^A-Za-z0-9]/.test(text),
    });
  };

  /* ================= HELPERS ================= */

  const handleSuccess = (msg) => {
    setSuccessMsg(msg);
    setErrorMsg("");
    setTimeout(() => {
      navigation.replace("MainTabs");
    }, 1500);
  };

  const handleError = (msg) => {
    setErrorMsg(msg);
    setSuccessMsg("");
    Alert.alert("Error", msg);
  };

  /* ================= EMAIL LOGIN ================= */

  const handleLogin = async () => {
    if (!emailValid) {
      handleError("Enter valid Gmail address ❌");
      return;
    }
    if (!isPasswordValid) {
      handleError("Password not strong enough ❌");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        if (Platform.OS === "web") {
          localStorage.setItem("token", data.token);
        } else {
          await SecureStore.setItemAsync("token", data.token);
        }
        handleSuccess("Login Successful ✅");
      } else {
        handleError(data.message || "Login failed ❌");
      }
    } catch {
      handleError("Server error ❌");
    } finally {
      setLoading(false);
    }
  };

  /* ================= GOOGLE BUTTON ================= */

  const handleGoogleAuth = async () => {
    if (Platform.OS === "web") {
      await promptAsync();
    } else {
      startWebViewGoogleLogin(); // ANDROID / EXPO GO
    }
  };

const showGoogleLogin = true;


  /* ================= UI ================= */

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={["#1E8E3E", "#2ECC71"]} style={styles.header}>
        <Text style={styles.headerTitle}>Welcome Back</Text>
        <Text style={styles.headerSubtitle}>Login to continue 🌱</Text>
      </LinearGradient>

      <View style={styles.card}>
        <Text style={styles.label}>Gmail Address *</Text>
        <TextInput
          style={[styles.input, !emailValid && styles.errorBorder]}
          placeholder="example@gmail.com"
          value={email}
          onChangeText={validateEmail}
        />

        <Text style={styles.label}>Password *</Text>
        <View style={styles.passwordWrapper}>
          <TextInput
            style={styles.passwordInput}
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={validatePassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={22}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.rulesBox}>
          <Rule text="Min 6 characters" valid={passwordChecks.length} />
          <Rule text="Uppercase letter" valid={passwordChecks.uppercase} />
          <Rule text="Lowercase letter" valid={passwordChecks.lowercase} />
          <Rule text="Number" valid={passwordChecks.number} />
          <Rule text="Special symbol" valid={passwordChecks.special} />
        </View>

        <TouchableOpacity
          style={styles.loginBtn}
          disabled={loading}
          onPress={handleLogin}
        >
          <Text style={styles.loginText}>
            {loading ? "Logging in..." : "LOGIN"}
          </Text>
        </TouchableOpacity>

        {request && showGoogleLogin && (
          <TouchableOpacity
            style={styles.googleBtn}
            onPress={handleGoogleAuth}
          >
            <Ionicons name="logo-google" size={20} color="#DB4437" />
            <Text style={styles.googleText}>Connect with Google</Text>
          </TouchableOpacity>
        )}

        <View style={styles.registerRow}>
          <Text style={styles.registerQuestion}>
            Don't have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={styles.registerAction}> Register</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ================= WEBVIEW MODAL ================= */}
      <Modal visible={showWebView} animationType="slide">
        <View style={{ flex: 1 }}>
          <TouchableOpacity
            style={{
              padding: 12,
              backgroundColor: "#E74C3C",
              alignItems: "center",
            }}
            onPress={() => setShowWebView(false)}
          >
            <Text style={{ color: "#fff", fontWeight: "700" }}>Close</Text>
          </TouchableOpacity>

          {webViewLoading && (
  <View
    style={{
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0,0,0,0.3)",
      zIndex: 10,
    }}
  >
    <Text style={{ color: "#fff", fontSize: 16 }}>
      Signing in with Google...
    </Text>
  </View>
)}

<WebView
  source={{ uri: webViewUrl }}
  onLoadStart={() => setWebViewLoading(true)}
  onLoadEnd={() => setWebViewLoading(false)}
  onNavigationStateChange={handleWebViewNavigation}
  startInLoadingState
/>

        </View>
      </Modal>
    </ScrollView>
  );
}

/* ================= RULE COMPONENT ================= */

const Rule = ({ text, valid }) => (
  <View style={styles.ruleItem}>
    <Ionicons
      name={valid ? "checkmark-circle" : "ellipse-outline"}
      size={16}
      color={valid ? "#2ECC71" : "#BDC3C7"}
    />
    <Text style={{ marginLeft: 8 }}>{text}</Text>
  </View>
);

/* ================= STYLES (UNCHANGED) ================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F5F7" },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  registerQuestion: { fontSize: 14, color: "#7F8C8D" },
  registerAction: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E8E3E",
  },

  header: {
    paddingTop: 70,
    paddingBottom: 45,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 15,
    color: "#E9F7EF",
    marginTop: 6,
  },

  card: {
    backgroundColor: "#FFFFFF",
    margin: 18,
    marginTop: -25,
    borderRadius: 22,
    padding: 24,
    elevation: 6,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    color: "#34495E",
  },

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

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFB",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E3E8ED",
    paddingHorizontal: 14,
    marginBottom: 10,
  },

  passwordInput: {
    flex: 1,
    paddingVertical: 14,
    color: "#2C3E50",
  },

  rulesBox: {
    backgroundColor: "#F9FBFC",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E6ECF1",
  },

  ruleItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  loginBtn: {
    backgroundColor: "#1E8E3E",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },

  loginText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  googleBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginTop: 14,
  },

  googleText: {
    marginLeft: 10,
    fontSize: 14,
    fontWeight: "600",
    color: "#34495E",
  },
});
