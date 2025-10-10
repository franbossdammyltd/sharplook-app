import React, { useEffect } from "react";
import "./global.css";
import AppNavigator from "./AppNavigator";
import { AuthProvider } from "./context/AuthContext";
import { StatusBar } from "react-native";
import { StatusBarProvider } from "./context/StatusBarContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";
import { toastConfig } from "./components/ToastComponent/ToastConfig";
import { CartProvider } from "./context/CartContext";
import { CallProvider } from "./context/CallContext";
import { FilterProvider } from "./context/FilterContext";
import notificationService from "./utils/notificationService";
import { createNavigationContainerRef } from "@react-navigation/native";

// ✅ Create navigation reference
export const navigationRef = createNavigationContainerRef();

if (__DEV__) {
  global.XMLHttpRequest = global.originalXMLHttpRequest
    ? global.originalXMLHttpRequest
    : global.XMLHttpRequest;
}

// ✅ Deep linking setup
const linking = {
  prefixes: ["sharplook://"],
  config: {
    screens: {
      ClientApp: {
        screens: {
          BookAppointmentScreen: "BookAppointmentScreen/:id",
        },
      },
    },
  },
};

export default function App() {
  useEffect(() => {
    // ✅ Set navigation ref for notification service
    notificationService.setNavigationRef(navigationRef, "CLIENT");

    const initializeNotifications = async () => {
      try {
        console.log("🔔 Initializing notification service...");
        const success = await notificationService.initialize();
        console.log("✅ Notification service initialized:", success);

        if (!success) {
          console.warn("⚠️ Failed to initialize notification service");
        } else {
          console.log("✅ Notifications ready for use");
        }

        // 🧪 Send a test local notification after successful initialization
        await notificationService.sendLocalNotification(
          "Test Notification",
          "This should appear immediately"
        );
      } catch (error) {
        console.error("❌ Error initializing notification service:", error);
      }
    };

    initializeNotifications();

    // ✅ Cleanup listeners on unmount
    return () => {
      try {
        notificationService.cleanup();
        console.log("🧹 Notification listeners cleaned up on app unmount");
      } catch (error) {
        console.error("Error during notification cleanup:", error);
      }
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBarProvider>
        <StatusBar barStyle="light-content" backgroundColor="#EB278D" />
        <AuthProvider>
          <CartProvider>
            <CallProvider>
              <FilterProvider>
                {/* ✅ Pass linking + navigation ref to AppNavigator */}
                <AppNavigator linking={linking} ref={navigationRef} />
                <Toast config={toastConfig} />
              </FilterProvider>
            </CallProvider>
          </CartProvider>
        </AuthProvider>
      </StatusBarProvider>
    </GestureHandlerRootView>
  );
}
// Zumer092025!



// my update 1
// import React, { useEffect } from "react";
// import "./global.css";
// import AppNavigator from "./AppNavigator";
// import { AuthProvider } from "./context/AuthContext";
// import { StatusBar } from "react-native";
// import { StatusBarProvider } from "./context/StatusBarContext";
// import { GestureHandlerRootView } from "react-native-gesture-handler";
// import Toast from "react-native-toast-message";
// import { toastConfig } from "./components/ToastComponent/ToastConfig";
// import { CartProvider } from "./context/CartContext";
// import { CallProvider } from "./context/CallContext";
// import { FilterProvider } from "./context/FilterContext";
// import notificationService from "./utils/notificationService";
// import { createNavigationContainerRef } from "@react-navigation/native";

// // ✅ Create navigation reference
// export const navigationRef = createNavigationContainerRef();

// if (__DEV__) {
//   global.XMLHttpRequest = global.originalXMLHttpRequest
//     ? global.originalXMLHttpRequest
//     : global.XMLHttpRequest;
// }

// // ✅ Deep linking setup
// const linking = {
//   prefixes: ["sharplook://"],
//   config: {
//     screens: {
//       ClientApp: {
//         screens: {
//           BookAppointmentScreen: "BookAppointmentScreen/:id",
//         },
//       },
//     },
//   },
// };

// export default function App() {
//   useEffect(() => {
//     // ✅ Set navigation ref for notification service
//     notificationService.setNavigationRef(navigationRef, "CLIENT");

//     // ✅ Initialize notification service
//     const initializeNotifications = async () => {
//       try {
//         console.log("Initializing notification service...");
//         const success = await notificationService.initialize();
//         console.log("Notification service initialization result:", success);

//         if (!success) {
//           console.warn("Failed to initialize notification service");
//         } else {
//           console.log("✅ Notification service initialized successfully");
//         }

//         // ✅ Trigger a test local notification only *after* initialization
//         await notificationService.sendLocalNotification(
//           "Test Notification",
//           "This should appear immediately"
//         );
//       } catch (error) {
//         console.error("❌ Error initializing notification service:", error);
//       }
//     };

//     initializeNotifications();

//     // ✅ Cleanup listeners when app unmounts
//     return () => {
//       notificationService.cleanup();
//     };
//   }, []);

//   return (
//     <GestureHandlerRootView style={{ flex: 1 }}>
//       <StatusBarProvider>
//         <StatusBar barStyle="light-content" backgroundColor="#EB278D" />
//         <AuthProvider>
//           <CartProvider>
//             <CallProvider>
//               <FilterProvider>
//                 <AppNavigator linking={linking} ref={navigationRef} />
//                 <Toast config={toastConfig} />
//               </FilterProvider>
//             </CallProvider>
//           </CartProvider>
//         </AuthProvider>
//       </StatusBarProvider>
//     </GestureHandlerRootView>
//   );
// }









// import React, { useEffect } from "react";
// import "./global.css";
// import AppNavigator from "./AppNavigator";
// import { AuthProvider } from "./context/AuthContext";
// import { StatusBar } from "react-native";
// import { StatusBarProvider, useStatusBar } from "./context/StatusBarContext";
// import { GestureHandlerRootView } from "react-native-gesture-handler";
// import Toast from "react-native-toast-message";
// import { toastConfig } from "./components/ToastComponent/ToastConfig";
// import { CartProvider } from "./context/CartContext";
// import { CallProvider } from "./context/CallContext";
// import { FilterProvider } from "./context/FilterContext";
// import notificationService from "./utils/notificationService";

// if (__DEV__) {
//   global.XMLHttpRequest = global.originalXMLHttpRequest
//     ? global.originalXMLHttpRequest
//     : global.XMLHttpRequest;
// }

// const linking = {
//   prefixes: ["sharplook://"],
//   config: {
//     screens: {
//       ClientApp: {
//         screens: {
//           BookAppointmentScreen: "BookAppointmentScreen/:id",
//         },
//       },
//     },
//   },
// };

// export default function App() {
//   useEffect(() => {
//     // Initialize notification service when app starts
//     const initializeNotifications = async () => {
//       try {
//         console.log("Initializing notification service...");
//         const success = await notificationService.initialize();
//         console.log("Notification service initialization result:", success);

//         if (!success) {
//           console.warn("Failed to initialize notification service");
//         }
//       } catch (error) {
//         console.error("Error initializing notification service:", error);
//       }
//     };

//     initializeNotifications();

//     // Cleanup on unmount
//     return () => {
//       notificationService.cleanup();
//     };
//   }, []);

//   return (
//     <GestureHandlerRootView style={{ flex: 1 }}>
//       <StatusBarProvider>
//         <StatusBar barStyle="light-content" backgroundColor="#EB278D" />
//         <AuthProvider>
//           <CartProvider>
//             <CallProvider>
//               <FilterProvider>
//                 {/* Pass linking prop to AppNavigator */}
//                 <AppNavigator linking={linking} />
//                 <Toast config={toastConfig} />
//               </FilterProvider>
//             </CallProvider>
//           </CartProvider>
//         </AuthProvider>
//       </StatusBarProvider>
//     </GestureHandlerRootView>
//   );
// }
