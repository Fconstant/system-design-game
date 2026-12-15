import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

function Prototype() {
  return (
    <main>
      <h1>Prototype screen</h1>
      <p>Replace this content with the requested screen and realistic mock states.</p>
    </main>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");
createRoot(root).render(<Prototype />);
