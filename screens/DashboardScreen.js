import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as SecureStore from "expo-secure-store";
import { Ionicons } from "@expo/vector-icons";

const BASE_URL = "https://expobackend-ykn9.onrender.com";

const getToken = async () => {
  if (Platform.OS === "web") return localStorage.getItem("token");
  return await SecureStore.getItemAsync("token");
};

export default function DashboardScreen() {
  const [stats, setStats] = useState({});
  const [points, setPoints] = useState(0);
  const [badges, setBadges] = useState([]);
  const [leaders, setLeaders] = useState([]);

  const [loading, setLoading] = useState(true);

  // Selected leaderboard user
  const [selectedUser, setSelectedUser] = useState(null);
  const [userActivities, setUserActivities] = useState([]);
  const [userLoading, setUserLoading] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const token = await getToken();

      const d = await fetch(`${BASE_URL}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      const p = await fetch(`${BASE_URL}/points`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      const b = await fetch(`${BASE_URL}/badges`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json());

      const l = await fetch(`${BASE_URL}/leaderboard`).then((r) => r.json());

      setStats(d);
      setPoints(p.totalPoints || 0);
      setBadges(b.badges || []);
      setLeaders(l || []);
    } catch (err) {
      console.log("Dashboard Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUserClick = async (userId) => {
    try {
      setUserLoading(true);

      const res = await fetch(`${BASE_URL}/leaderboard/${userId}`);
      const data = await res.json();

      setSelectedUser({
        ...data.user,
        badges: data.badges || [],
        totalPoints: data.totalPoints || 0,
        totalActivities: data.totalActivities || 0,
      });

      setUserActivities(data.activities || []);
    } catch (err) {
      console.log("User Fetch Error:", err);
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HERO */}
      <LinearGradient colors={["#1E8E3E", "#2ECC71"]} style={styles.hero}>
        <Text style={styles.welcome}>Welcome back 🌿</Text>
        <Text style={styles.points}>{points}</Text>
        <Text style={styles.level}>Eco Points</Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#1E8E3E" />
          <Text style={styles.loadingText}>Loading dashboard...</Text>
        </View>
      ) : (
        <>
          {/* BADGES */}
          <Section title="🏅 Your Badges">
            {badges.length === 0 ? (
              <Text style={styles.emptyText}>No badges unlocked yet</Text>
            ) : (
              <View style={styles.badgeWrap}>
                {badges.map((b, i) => (
                  <View key={i} style={styles.badgeChip}>
                    <Text style={styles.badgeText}>{b}</Text>
                  </View>
                ))}
              </View>
            )}
          </Section>

          {/* IMPACT */}
          <Section title="📊 Impact Summary">
            <StatRow label="Total Activities" value={stats.totalActivities || 0} />
            <StatRow label="CO₂ Saved" value={`${stats.totalCO2 || 0} kg`} />
            <StatRow label="Water Saved" value={`${stats.totalWater || 0} L`} />
          </Section>

          {/* LEADERBOARD */}
          <Section title="🏆 Leaderboard (Click a user)">
            {leaders.length === 0 ? (
              <Text style={styles.emptyText}>No rankings available</Text>
            ) : (
              <View style={styles.table}>
                {/* Header */}
                <View style={[styles.tableRow, styles.tableHeader]}>
                  <Text style={[styles.cellRank, styles.headerText]}>RANK</Text>
                  <Text style={[styles.cellName, styles.headerText]}>USER</Text>
                  <Text style={[styles.cellPoints, styles.headerText]}>
                    POINTS
                  </Text>
                </View>

                {/* Rows */}
                {leaders.map((item, index) => (
                  <TouchableOpacity
                    key={item.userId}
                    onPress={() => handleUserClick(item.userId)}
                    style={[
                      styles.tableRow,
                      index === 0 && styles.goldRow,
                      index === 1 && styles.silverRow,
                      index === 2 && styles.bronzeRow,
                    ]}
                  >
                    <Text style={styles.cellRank}>
                      {index === 0
                        ? "🥇"
                        : index === 1
                        ? "🥈"
                        : index === 2
                        ? "🥉"
                        : `#${item.rank}`}
                    </Text>

                    <View style={{ width: "50%" }}>
                      <Text style={styles.cellName} numberOfLines={1}>
                        {item.name}
                      </Text>

                      <Text style={styles.badgeMini} numberOfLines={1}>
                        {item.badges && item.badges.length > 0
                          ? item.badges
                              .slice(0, 3)
                              .map((b) => b.split(" ")[0])
                              .join(" ")
                          : "No badges"}
                      </Text>
                    </View>

                    <Text style={styles.cellPoints}>{item.points}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Section>

          {/* SELECTED USER DETAILS */}
          {selectedUser && (
            <Section title="👤 Selected User Details">
              {userLoading ? (
                <ActivityIndicator size="large" color="#1E8E3E" />
              ) : (
                <>
                  <View style={styles.userBox}>
                    <Ionicons name="person-circle" size={50} color="#1E8E3E" />
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.userName}>{selectedUser.name}</Text>
                      <Text style={styles.userEmail}>{selectedUser.email}</Text>
                      <Text style={styles.userMeta}>
                        Total Points: {selectedUser.totalPoints}
                      </Text>
                      <Text style={styles.userMeta}>
                        Total Activities: {selectedUser.totalActivities}
                      </Text>
                    </View>
                  </View>

                  {/* USER BADGES */}
                  <Text style={styles.subTitle}>🏅 Badges Earned</Text>
                  {selectedUser.badges.length === 0 ? (
                    <Text style={styles.emptyText}>No badges earned yet</Text>
                  ) : (
                    <View style={styles.badgeWrap}>
                      {selectedUser.badges.map((b, i) => (
                        <View key={i} style={styles.badgeChip}>
                          <Text style={styles.badgeText}>{b}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* USER ACTIVITIES */}
                  <Text style={styles.subTitle}>📌 Activities Completed</Text>

                  {userActivities.length === 0 ? (
                    <Text style={styles.emptyText}>No activities found</Text>
                  ) : (
                    userActivities.map((act) => (
                      <View key={act._id} style={styles.activityCard}>
                        <Text style={styles.actTitle}>{act.title}</Text>
                        <Text style={styles.actMeta}>
                          {act.category} • {act.value}
                        </Text>
                        <Text style={styles.actMeta}>📍 {act.location}</Text>
                        <Text style={styles.actMeta}>📅 {act.date}</Text>
                        <Text style={styles.actPoints}>
                          +{act.pointsEarned} points
                        </Text>
                      </View>
                    ))
                  )}

                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => {
                      setSelectedUser(null);
                      setUserActivities([]);
                    }}
                  >
                    <Text style={styles.closeBtnText}>Close</Text>
                  </TouchableOpacity>
                </>
              )}
            </Section>
          )}

          <View style={{ height: 40 }} />
        </>
      )}
    </ScrollView>
  );
}

const Section = ({ title, children }) => (
  <View style={styles.card}>
    <Text style={styles.cardTitle}>{title}</Text>
    {children}
  </View>
);

const StatRow = ({ label, value }) => (
  <View style={styles.statRow}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F8",
  },

  hero: {
    paddingVertical: 40,
    alignItems: "center",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  welcome: {
    color: "#EAFBF7",
    fontSize: 14,
  },
  points: {
    fontSize: 44,
    fontWeight: "900",
    color: "#fff",
    marginVertical: 4,
  },
  level: {
    color: "#DFF6F0",
    fontSize: 13,
    fontWeight: "600",
  },

  loadingBox: {
    padding: 20,
    alignItems: "center",
    marginTop: 30,
  },
  loadingText: {
    marginTop: 10,
    fontWeight: "700",
    color: "#555",
  },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
    color: "#222",
  },

  badgeWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  badgeChip: {
    backgroundColor: "#E8F8F5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E8E3E",
  },

  badgeMini: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "700",
    color: "#1E8E3E",
  },

  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: "#555",
    fontWeight: "600",
  },
  statValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1E8E3E",
  },

  /* ===== LEADERBOARD TABLE ===== */

  table: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5EFEA",
  },

  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: "center",
    backgroundColor: "#fff",
  },

  tableHeader: {
    backgroundColor: "#1E8E3E",
  },

  headerText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
    textAlign: "left",
  },

  cellRank: {
    width: "20%",
    fontWeight: "800",
    fontSize: 13,
    color: "#333",
    textAlign: "left",
  },

  cellName: {
    width: "50%",
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    textAlign: "left",
  },

  // cellPoints: {
  //   width: "30%",
  //   textAlign: "right",
  //   paddingRight: 4,
  //   fontSize: 14,
  //   fontWeight: "800",
  //   color: "#1E8E3E",
  // },
cellPoints: {
  // width: "30%",
  marginLeft: "auto",        // ✅ pushes column to extreme right (KEY FIX)
  textAlign: "right",
  alignSelf: "flex-end",     // ✅ fixes web alignment
  paddingRight: 4,
  fontSize: 14,
  fontWeight: "800",
  color: "#1E8E3E",
},

  goldRow: {
    backgroundColor: "#FFF9E6",
  },
  silverRow: {
    backgroundColor: "#F4F6F8",
  },
  bronzeRow: {
    backgroundColor: "#FFF1E8",
  },

  emptyText: {
    fontSize: 13,
    color: "#777",
  },

  userBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1E8E3E",
  },
  userEmail: {
    fontSize: 12,
    color: "#555",
    fontWeight: "600",
  },
  userMeta: {
    fontSize: 12,
    fontWeight: "700",
    color: "#333",
    marginTop: 2,
  },

  subTitle: {
    fontSize: 14,
    fontWeight: "900",
    marginBottom: 10,
    marginTop: 10,
    color: "#222",
  },

  activityCard: {
    backgroundColor: "#F1F8F4",
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#DDE7E1",
  },
  actTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1E8E3E",
  },
  actMeta: {
    fontSize: 12,
    fontWeight: "600",
    color: "#444",
    marginTop: 2,
  },
  actPoints: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "900",
    color: "#0F5132",
  },

  closeBtn: {
    marginTop: 14,
    backgroundColor: "#1E8E3E",
    padding: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  closeBtnText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 14,
  },
});
