import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";


export default function Landing({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;


  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);


  const onPressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };


  const onPressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };


  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
       {/* Hero Section */}
<Animated.Image
  source={require("../assets/images/eco.jpg")}
  style={[
    styles.image,
    { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
  ]}
  resizeMode="contain"
/>


<Animated.View
  style={[
    styles.heroTextBox,
    { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
  ]}
>
  <Text style={styles.heroTitle}>Act Green. Earn Rewards.</Text>
  <Text style={styles.heroSubtitle}>
    Every small eco-friendly action creates a big environmental impact
  </Text>
</Animated.View>


{/* Quote */}
<Animated.View style={styles.quoteBox}>
  <Text style={styles.quote}>
    “Small actions by millions of people can transform the planet.”
  </Text>
</Animated.View>


{/* What App Does */}
<Animated.View style={styles.section}>
  <Text style={styles.sectionTitle}>What This Platform Does</Text>
  <Text style={styles.desc}>
    Record and track eco-friendly activities like:
  </Text>


  <View style={styles.bulletRow}><Text style={styles.bullet}>🌱</Text><Text style={styles.bulletText}>Tree Plantation</Text></View>
  <View style={styles.bulletRow}><Text style={styles.bullet}>💧</Text><Text style={styles.bulletText}>Water Conservation</Text></View>
  <View style={styles.bulletRow}><Text style={styles.bullet}>🧹</Text><Text style={styles.bulletText}>Cleanliness Drives</Text></View>
  <View style={styles.bulletRow}><Text style={styles.bullet}>♻️</Text><Text style={styles.bulletText}>Sustainable Daily Habits</Text></View>
</Animated.View>


{/* Gamification Card */}
<Animated.View style={styles.card}>
  <Ionicons name="trophy-outline" size={36} color="#1E8E3E" />
  <Text style={styles.cardTitle}>Gamified Eco Experience</Text>
  <Text style={styles.cardText}>
    Complete activities, earn eco points, unlock badges,
    and stay motivated through challenges.
  </Text>
</Animated.View>


{/* Government / NGO Info */}
<Animated.View style={styles.govBox}>
  <Text style={styles.govTitle}>Environmental Initiatives Hub</Text>
  <Text style={styles.govText}>
    Discover environmental projects undertaken by the Government of India
    and various NGOs focused on sustainability and conservation.
  </Text>
  <Text style={styles.govText}>
    Learn about national tree plantation programs, water conservation
    efforts, cleanliness missions, and green initiatives.
  </Text>
</Animated.View>


{/* CTA */}
<Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
  <TouchableOpacity
    activeOpacity={0.85}
    onPressIn={onPressIn}
    onPressOut={onPressOut}
    onPress={() => navigation.replace("Login")}
  >
    <LinearGradient
      colors={["#1E8E3E", "#2ECC71"]}
      style={styles.ctaBtn}
    >
      <Text style={styles.ctaText}>Start Your Green Journey</Text>
      <Ionicons name="arrow-forward" size={18} color="#fff" />
    </LinearGradient>
  </TouchableOpacity>
</Animated.View>


      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },


  scrollContent: {
    alignItems: "center",
    paddingBottom: 60,
    paddingHorizontal: Platform.OS === "web" ? 48 : 0,
  },


  image: {
    width: "100%",
    height: 300,
    marginTop: 30,
  },


  heroTextBox: {
    width: "90%",
    alignItems: "center",
    marginTop: 10,
  },


  heroTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#14532D",
    letterSpacing: 0.5,
  },


  heroSubtitle: {
    fontSize: 15,
    color: "#475569",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 22,
  },


  quoteBox: {
    width: "85%",
    marginVertical: 18,
  },


  quote: {
    fontSize: 15,
    fontStyle: "italic",
    color: "#2F855A",
    textAlign: "center",
    fontWeight: "600",
  },


  section: {
    width: "88%",
    marginTop: 28,
  },


  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 10,
    color: "#0F172A",
  },


  desc: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 10,
  },


  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },


  bullet: {
    fontSize: 16,
    marginRight: 8,
  },


  bulletText: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "500",
  },


  card: {
    width: "88%",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 20,
    marginTop: 30,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },


  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 12,
    marginBottom: 6,
    color: "#0F172A",
  },


  cardText: {
    fontSize: 14,
    textAlign: "center",
    color: "#64748B",
    lineHeight: 22,
  },


  govBox: {
    width: "88%",
    marginTop: 30,
    backgroundColor: "#ECFDF5",
    padding: 20,
    borderRadius: 20,
  },


  govTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#166534",
    marginBottom: 8,
  },


  govText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 22,
    marginBottom: 6,
  },


  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 32,
    gap: 8,
    marginTop: 36,
  },


  ctaText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.4,
  },
});
