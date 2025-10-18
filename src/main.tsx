import "./utils/pdfworker.ts";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "@fontsource/inter";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";

function isInputNumberElement(el: HTMLElement | null) {
  if (!el) return false;
  // AntD InputNumber usually has class 'ant-input-number-input'
  return el.classList.contains("ant-input-number-input");
}

window.addEventListener("keydown", (e) => {
  const target = e.target as HTMLElement;

  if (isInputNumberElement(target)) {
    // Allow control keys
    if (
      ["Backspace", "Tab", "ArrowLeft", "ArrowRight", "Delete"].includes(e.key)
    )
      return;

    // Allow digits and one decimal point
    if (/^\d$/.test(e.key)) return;

    if (e.key === ".") {
      // Prevent multiple decimals
      const input = target as HTMLInputElement;
      if (input.value.includes(".")) {
        e.preventDefault();
      }
      return;
    }
    e.preventDefault();
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);
