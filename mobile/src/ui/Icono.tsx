import { Text, View } from "react-native";

import { fuentesListas } from "./fuentes";
import { colores, icono as tamanosIcono } from "./tema";

/**
 * Mapa cerrado nombre → glifo de Material Symbols Outlined 300 (contracts/guia-visual.md §7).
 * Códigos tomados del cmap de assets/fonts/MaterialSymbolsOutlined-300.ttf.
 */
const GLIFOS = {
  dia: 0xe935, // calendar_today
  presupuesto: 0xe850, // account_balance_wallet
  dashboard: 0xe26b, // bar_chart
  reportes: 0xe873, // description
  ajustes: 0xe8b8, // settings
  anterior: 0xe5cb, // chevron_left
  siguiente: 0xe5cc, // chevron_right
  mas: 0xe5d3, // more_horiz
  abrir: 0xe5cf, // expand_more
  "cerrar-panel": 0xe5ce, // expand_less
  cerrar: 0xe5cd, // close
  filtro: 0xe429, // tune
  buscar: 0xe8b6, // search
  agregar: 0xe145, // add
  marca: 0xe5ca, // check
  info: 0xe88e, // info
  advertencia: 0xe002, // warning
  error: 0xe001, // error
  ok: 0xe86c, // check_circle
  "vacio-dia": 0xef6e, // receipt_long
  "vacio-grafico": 0xe24b, // insert_chart
  "vacio-lista": 0xe1a1, // inventory_2
} as const;

export type NombreIcono = keyof typeof GLIFOS;

type Props = { nombre: NombreIcono; tamano?: number; color?: string };

/** Ícono de línea decorativo: el nombre accesible lo da el control que lo contiene (FR-015). */
export const Icono = ({ nombre, tamano = tamanosIcono.normal, color = colores.tintaSecundaria }: Props) => {
  if (!fuentesListas()) {
    return <View style={{ width: tamano, height: tamano }} accessibilityElementsHidden importantForAccessibility="no" />;
  }
  return (
    <Text
      allowFontScaling={false}
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ fontFamily: "MaterialSymbols", fontSize: tamano, lineHeight: tamano, width: tamano, height: tamano, color, textAlign: "center" }}
    >
      {String.fromCodePoint(GLIFOS[nombre])}
    </Text>
  );
};
