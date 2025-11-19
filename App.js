import { useState, useEffect, useRef } from "react";
import { Button, Platform, View, Text } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

// Configura como as notificações aparecerão
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [expoPushToken, setExpoPushToken] = useState("");
  const [notification, setNotification] = useState(false);

  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      console.log("TOKEN EXPO ==> ", token);
      setExpoPushToken(token);
    });

    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        setNotification(notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Usuário clicou na notificação:", response);
      });

    return () => {
      Notifications.removeNotificationSubscription(notificationListener.current);
      Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ padding: 10 }}>Expo Push Token:</Text>
      <Text style={{ padding: 10 }}>{expoPushToken}</Text>

      <Button
        title="Enviar notificação local"
        onPress={async () => {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Olá Larissinha",
              body: "Essa é uma notificação local programada!",
            },
            trigger: { seconds: 2 },
          });
        }}
      />

      <Text style={{ marginTop: 20 }}>
        Última notificação:{" "}
        {notification ? notification.request.content.body : "Nenhuma ainda"}
      </Text>
    </View>
  );
}

async function registerForPushNotificationsAsync() {
  let token;

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      alert("Permissão negada!");
      return;
    }

    token = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("TOKEN EXPO OBTIDO: ", token);
  } else {
    alert("Você precisa testar em um dispositivo físico!");
  }

  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  return token;
}
