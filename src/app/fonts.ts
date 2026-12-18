import { Archivo, IBM_Plex_Mono } from "next/font/google";

// Direction « Signal » : Archivo très gras pour les titres et le texte, IBM Plex Mono pour les détails.
const archivo = Archivo({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "800", "900"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "500"] });

// Le texte courant utilise aussi Archivo (en 400 / 500).
export const fontVariables = `${archivo.variable} ${plexMono.variable}`;
