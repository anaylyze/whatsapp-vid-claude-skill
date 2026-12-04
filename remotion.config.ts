import { Config } from "@remotion/cli/config";

// The bundled headless shell won't launch on this PC; use installed Chrome.
Config.setBrowserExecutable("C:/Program Files/Google/Chrome/Application/chrome.exe");
Config.setChromiumOpenGlRenderer("angle");
