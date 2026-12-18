import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";

// Direction « Trace réseau » : Space Grotesk pour les titres, Inter pour le texte,
// JetBrains Mono pour les détails techniques (libellés, dates, stack, statuts).
const spaceGrotesk = Space_Grotesk({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700"] });
const inter = Inter({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] });
const jetbrains = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "500"] });

export const fontVariables = `${spaceGrotesk.variable} ${inter.variable} ${jetbrains.variable}`;
