import React from "react";
import ReactDOM from "react-dom/client";

// ✅ Global styles
import "./index.css";

// ✅ State management
import { Provider } from "react-redux";
import store, { persistor } from "./redux/store";
import { PersistGate } from "redux-persist/integration/react";

// ✅ Routing
import { RouterProvider } from "react-router-dom";
import routes from "./routes/Routes";

// ✅ App providers
import AuthProvider from "./provider/AuthProvider";
import ThemeProvider from "./provider/ThemeProvider";

// ✅ App utilities
import Loading from "./components/shared/Loading";

const RootApp = () => {
  return (
    <ThemeProvider>
      <Provider store={store}>
        <PersistGate loading={<Loading />} persistor={persistor}>
          <AuthProvider>
            <RouterProvider router={routes} />
          </AuthProvider>
        </PersistGate>
      </Provider>
    </ThemeProvider>
  );
};

// ✅ App rendering
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RootApp />
  </React.StrictMode>,
);
