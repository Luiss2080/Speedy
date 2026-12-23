import { FontAwesome6 } from "@expo/vector-icons";
import { useState } from "react";
import { Linking, Text, View } from "react-native";

import { DialogoApp } from "../DialogoApp";
import { Pulsa } from "../Pulsa";

type Red = {
  nombre: string;
  icono: keyof typeof FontAwesome6.glyphMap;
  /** Color de la marca de la red. */
  color: string;
  /** Perfil de Speedy en la red; vacío mientras no exista. */
  url: string;
};

/** Redes de Speedy con su ícono real (FontAwesome6). Cuando haya perfil, se pone su enlace en `url`. */
const REDES: Red[] = [
  { nombre: "WhatsApp", icono: "whatsapp", color: "#25D366", url: "" },
  { nombre: "Facebook", icono: "facebook-f", color: "#1877F2", url: "" },
  { nombre: "Instagram", icono: "instagram", color: "#E4405F", url: "" },
  { nombre: "TikTok", icono: "tiktok", color: "#000000", url: "" },
  { nombre: "X", icono: "x-twitter", color: "#000000", url: "" },
];

/** Fila «Síguenos en redes» del pie del login. Sin enlace muestra el diálogo «Muy pronto». */
export function RedesSociales() {
  const [pendiente, setPendiente] = useState<string | null>(null);

  const abrir = (red: Red) => {
    if (!red.url) {
      setPendiente(red.nombre);
      return;
    }
    Linking.openURL(red.url).catch(() => setPendiente(red.nombre));
  };

  return (
    <View className="items-center pt-[6px] pb-[18px] px-[20px]">
      <Text className="text-white/70 text-[13px] font-semibold mb-[10px]">Síguenos en redes</Text>
      <View className="flex-row gap-[12px]">
        {REDES.map((red) => (
          <Pulsa key={red.nombre} onPress={() => abrir(red)} accessibilityRole="link" accessibilityLabel={`Speedy en ${red.nombre}`}>
            <View
              className="w-[42px] h-[42px] rounded-pildora items-center justify-center border border-white/20"
              style={{ backgroundColor: red.color }}
            >
              <FontAwesome6 name={red.icono} size={18} color="#FFFFFF" brand />
            </View>
          </Pulsa>
        ))}
      </View>

      <DialogoApp
        visible={!!pendiente}
        titulo="Muy pronto"
        mensaje={`Pronto vas a poder seguir a Speedy en ${pendiente ?? "redes"}. Te avisaremos cuando la cuenta esté lista.`}
        icono="megaphone-outline"
        textoAceptar="Entendido"
        onAceptar={() => setPendiente(null)}
      />
    </View>
  );
}
