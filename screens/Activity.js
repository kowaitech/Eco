  import { useState, useEffect } from "react";
  import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Platform,
    Alert,
    Image,
  } from "react-native";
  import { Ionicons } from "@expo/vector-icons";
  import * as SecureStore from "expo-secure-store";
  import * as Location from "expo-location";
  import * as ImagePicker from "expo-image-picker";
  import DateTimePicker from "@react-native-community/datetimepicker";


  const BASE_URL = "https://expobackend-ykn9.onrender.com";


  /* ================= TOKEN ================= */
  const getToken = async () => {
    if (Platform.OS === "web") return localStorage.getItem("token");
    return await SecureStore.getItemAsync("token");
  };


  export default function AddActivity({ route, navigation }) {
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [date, setDate] = useState("");
    const [selectedDate, setSelectedDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [location, setLocation] = useState("");
    const [value, setValue] = useState("");
    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(false);


    const { category: navCategory, title: navTitle } = route?.params || {};


    /* ================= ALERT ================= */
    const showAlert = (title, message, callback) => {
      if (Platform.OS === "web") {
        window.alert(`${title}\n\n${message}`);
        callback && callback();
      } else {
        Alert.alert(title, message, [{ text: "OK", onPress: callback }]);
      }
    };


    /* ================= PREFILL ================= */
    useEffect(() => {
      if (navCategory) setCategory(navCategory);
      if (navTitle) setTitle(navTitle);
    }, [navCategory, navTitle]);


    /* ================= DATE PICKER ================= */
    const onDateChange = (event, pickedDate) => {
      setShowDatePicker(false);
      if (pickedDate) {
        const formatted = pickedDate.toISOString().split("T")[0]; // YYYY-MM-DD
        setSelectedDate(pickedDate);
        setDate(formatted);
      }
    };


    /* ================= LOCATION ================= */
    const fetchLocation = async () => {
      try {
        if (Platform.OS === "web") {
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              const { latitude, longitude } = pos.coords;
              const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
              );
              const data = await res.json();
              const city =
                data.address.city ||
                data.address.town ||
                data.address.village ||
                "";
              const state = data.address.state || "";
              const country = data.address.country || "";
              setLocation(`${city}, ${state}, ${country}`);
            },
            () => showAlert("Location Error", "Location access denied")
          );
        } else {
          const { status } = await Location.requestForegroundPermissionsAsync();
          if (status !== "granted") {
            showAlert("Permission Denied", "Location permission required");
            return;
          }
          const loc = await Location.getCurrentPositionAsync({});
          const geo = await Location.reverseGeocodeAsync({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
          if (geo.length > 0) {
            const { city, region, country } = geo[0];
            setLocation(`${city || ""}, ${region || ""}, ${country || ""}`);
          }
        }
      } catch {
        showAlert("Error", "Unable to fetch location");
      }
    };


    /* ================= CAMERA ================= */
    const capturePhoto = async () => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        showAlert("Permission Denied", "Camera permission required");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.6,
        allowsEditing: true,
      });
      if (!result.canceled) {
        setPhoto(result.assets[0].uri);
      }
    };


    /* ================= LABEL ================= */
    const getDynamicLabel = () => {
      switch (category) {
        case "Green Transportation":
          return "Distance Covered (km)";
        case "Water Conservation":
          return "Water Saved (liters)";
        case "Tree Plantation":
          return "Number of Trees Planted";
        case "Energy Saving":
          return "Units Saved (kWh)";
        case "Waste Reduction":
          return "Waste Reduced (kg)";
        default:
          return "Quantity";
      }
    };


    /* ================= SUBMIT ================= */
    const handleSubmit = async () => {
      if (!title.trim())
        return showAlert("Validation Error", "Activity title is required");


      if (!category)
        return showAlert("Validation Error", "Category is required");


      if (!date)
        return showAlert("Validation Error", "Date is required");


      if (!value)
        return showAlert("Validation Error", "Quantity is required");


      const numericValue = Number(value);
      if (isNaN(numericValue) || numericValue < 1)
        return showAlert(
          "Validation Error",
          "Quantity must be a number greater than or equal to 1"
        );


      if (!location.trim())
        return showAlert("Validation Error", "Location is required");


      if (!photo)
        return showAlert("Validation Error", "Photo is required");


      try {
        setLoading(true);
        const token = await getToken();


        if (!token) {
          showAlert("Session Expired", "Please login again", () =>
            navigation.replace("Login")
          );
          return;
        }


        const response = await fetch(`${BASE_URL}/activities`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title,
            category,
            description,
            date,                 // ✅ DATE SENT
            location,
            value: numericValue,  // ✅ NUMBER SENT
            activityType: "Personal",
          }),
        });


        const data = await response.json();


        if (response.ok) {
          showAlert("Success", "Activity recorded successfully 🌱", () => {
            navigation.replace("MainTabs", { screen: "Dashboard" });
          });
        } else {
          showAlert("Error", data.message || "Submission failed");
        }
      } catch {
        showAlert("Error", "Server not reachable");
      } finally {
        setLoading(false);
      }
    };


    return (
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#1E8E3E" />
        </TouchableOpacity>


        <Text style={styles.heading}>Add Eco Activity</Text>


        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Activity Title *"
            value={title}
            onChangeText={setTitle}
          />


          <TextInput
            style={styles.input}
            placeholder="Category *"
            value={category}
            editable={false}
          />


      
  {/* DATE INPUT */}
  {Platform.OS === "web" ? (
    <View style={styles.webInputWrapper}>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        style={styles.webInput}
      />
    </View>
  ) : (
    <>
      <TouchableOpacity onPress={() => setShowDatePicker(true)}>
        <TextInput
          style={styles.input}
          placeholder="Activity Date *"
          value={date}
          editable={false}
        />
      </TouchableOpacity>


      {showDatePicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}
    </>
  )}


          {/* NUMBER INPUT */}
      {/* QUANTITY INPUT */}
  <Text style={styles.helperText}>
    Minimum value allowed: 1
  </Text>


  {Platform.OS === "web" ? (
    <View style={styles.webInputWrapper}>
      <input
        type="number"
        min="1"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={styles.webInput}
      />
    </View>
  ) : (
    <TextInput
      style={styles.input}
      placeholder={getDynamicLabel() + " *"}
      keyboardType="numeric"
      value={value}
      onChangeText={(text) =>
        setValue(text.replace(/[^0-9]/g, ""))
      }
    />
  )}


  {value !== "" && Number(value) < 1 && (
    <Text style={styles.errorText}>
      Please enter a value greater than or equal to 1
    </Text>
  )}




          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description *"
            value={description}
            onChangeText={setDescription}
            multiline
          />


          <View style={styles.inlineActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={fetchLocation}>
              <Ionicons name="location" size={18} color="#1E8E3E" />
              <Text style={styles.actionText}>Use Location</Text>
            </TouchableOpacity>


            <TouchableOpacity style={styles.actionBtn} onPress={capturePhoto}>
              <Ionicons name="camera" size={18} color="#1E8E3E" />
              <Text style={styles.actionText}>Capture Photo</Text>
            </TouchableOpacity>
          </View>


          <TextInput
            style={styles.input}
            placeholder="Location *"
            value={location}
            onChangeText={setLocation}
          />


          {photo && (
            <View style={styles.imageCard}>
              <Image source={{ uri: photo }} style={styles.preview} />
            </View>
          )}


          <TouchableOpacity
            style={[styles.button, loading && styles.disabledBtn]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Submitting..." : "SUBMIT ACTIVITY"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }


  /* ================= STYLES ================= */
  const styles = StyleSheet.create({
    container: {
      padding: 20,
      backgroundColor: "#F4F6F8",
      flexGrow: 1,
    },
    backBtn: {
      position: "absolute",
      top: 50,
      left: 15,
    },
    heading: {
      fontSize: 26,
      fontWeight: "900",
      color: "#1E8E3E",
      textAlign: "center",
      marginTop: 40,
      marginBottom: 20,
    },
    card: {
      backgroundColor: "#fff",
      borderRadius: 22,
      padding: 20,
      elevation: 4,
    },
    input: {
      backgroundColor: "#F1F8F4",
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: "#DDE7E1",
      fontSize: 15,
      height: 52,
    },
    textArea: {
      height: 90,
      textAlignVertical: "top",
    },
    inlineActions: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 14,
    },
    actionBtn: {
      flexDirection: "row",
      alignItems: "center",
    },
    actionText: {
      marginLeft: 6,
      fontWeight: "600",
      color: "#1E8E3E",
    },
    imageCard: {
      borderRadius: 16,
      overflow: "hidden",
      marginBottom: 14,
    },
    preview: {
      width: "100%",
      height: 200,
    },
    button: {
      backgroundColor: "#1E8E3E",
      paddingVertical: 16,
      borderRadius: 18,
      alignItems: "center",
    },
    disabledBtn: {
      opacity: 0.6,
    },
    buttonText: {
      color: "#fff",
      fontWeight: "800",
      fontSize: 16,
    },
    helperText: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 6,
  },


  errorText: {
    fontSize: 12,
    color: "#DC2626",
    marginBottom: 10,
  },


  webInputWrapper: {
    width: "100%",
    marginBottom: 14,
  },




  webInput: {
    width: "100%",
    height: 52,
    paddingLeft: 16,
    paddingRight: 16,
    fontSize: 15,
    borderRadius: 14,
    border: "1px solid #DDE7E1",
    backgroundColor: "#F1F8F4",
    outline: "none",
    boxSizing: "border-box",   // 🔥 THIS FIXES WIDTH ISSUE
  },


  });



