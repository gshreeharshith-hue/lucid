export const THEME_STORAGE_KEY = "lucid-theme";

/**
 * Runs inline, before the first paint.
 *
 * The server always sends `<html class="dark">` because it can't read
 * localStorage. If we waited for React to load before applying a saved "light"
 * preference, the user would see a dark flash on every visit. The try/catch is
 * there because some privacy modes throw when localStorage is touched.
 */
export const themeInitScript = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.classList.remove("dark")}catch{}`;
