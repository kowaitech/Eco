import { useEffect } from "react";
import * as Google from "expo-auth-session/providers/google";

export function useGoogleWebAuth(onSuccess, onError) {
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId:
      "820920057869-2hfj2lblsjp7lk0ueuij5s22n9vdlq86.apps.googleusercontent.com",
  });

  useEffect(() => {
    if (response?.type === "success") {
      const token = response.authentication?.accessToken;
      if (token) onSuccess(token);
      else onError("Google token not received ❌");
    }

    if (response?.type === "error") {
      onError("Google Login Failed ❌");
    }
  }, [response]);

  return { promptAsync };
}
