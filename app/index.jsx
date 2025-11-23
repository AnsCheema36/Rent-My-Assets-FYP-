import React from "react";
import AppSplashScreen from "../components/splash-screen";
import {
  configureReanimatedLogger,
  ReanimatedLogLevel,
} from "react-native-reanimated";

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});
const Home = () => {
  return <AppSplashScreen />;
};

export default Home;
