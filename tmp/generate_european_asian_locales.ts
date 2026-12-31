import fs from "fs";
import path from "path";
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en";
import type { ExpansionPhase5Bundle } from "../src/i18n/expansion/phase5/types";

function writeBundle(code: string, bundle: ExpansionPhase5Bundle) {
  const codeUpper = code.toUpperCase();
  const filePath = path.join(process.cwd(), `src/i18n/expansion/phase5/${code}.ts`);
  const content = `import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";

export const EXPANSION_PHASE5_${codeUpper}: ExpansionPhase5Bundle = ${JSON.stringify(bundle, null, 2)};
`;
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`Successfully written ${code}.ts`);
}

// 2. SPANISH (es)
const ES_BUNDLE: ExpansionPhase5Bundle = {
  emergencyFund: {
    navName: "Fondo de Emergencia y Fondo de Maniobra",
    shortDesc: "Calcula meses de cobertura de efectivo, metas de 3 a 12 meses según tu estabilidad y rentabilidad en cuentas remuneradas.",
    seoTitle: "Fondo de Emergencia y Fondo de Maniobra | Functivo",
    seoDescription: "Calcula con precisión meses de fondo de emergencia, objetivos de seguridad de 3 a 12 meses, intereses en cuentas remuneradas y 3 niveles.",
    badge: "Mejorado · Red de Seguridad",
    heading: "Planificador de Fondo de Emergencia y Reserva de Efectivo",
    subtitle: "Conoce cuántos días resiste tu dinero en imprevistos, personaliza tu objetivo de 3 a 12 meses y compara cuentas de alto rendimiento.",
    lastUpdatedLabel: "Parámetros actualizados",
    privacyNote: "Los cálculos se realizan en tu navegador y no se guardan en ningún servidor externo.",
    saveLocalLabel: "Guardar mis datos en este dispositivo",
    shareLabel: "Compartir Plan",
    copiedLabel: "Enlace copiado",
    resetLabel: "Restablecer",
    exportCsvLabel: "Exportar Plan CSV",
    tabs: { runway: "Calculadora de Maniobra", target: "Objetivo de Estabilidad", hysa: "Remunerada vs. Corriente", tiered: "Estrategia en 3 Niveles" },
    presets: { stable_single: "Asalariado en Alquiler ($3.2k/mes)", family_dependents: "Familia con Hipoteca ($5.4k/mes)", freelance_variable: "Autónomo Variable ($4.2k/mes)" },
    stabilityOptions: { dual_salaried: "Ingreso Doble Asalariado (Base 3 meses)", single_salaried: "Ingreso Único Asalariado (Base 6 meses)", commission_freelance: "Autónomo / Comisiones (Base 9 meses)", business_volatile: "Empresario / Alto Riesgo (Base 12 meses)" },
    housingOptions: { renter: "Alquiler (Sin reparaciones)", homeowner: "Propietario (+1 mes de mantenimiento)" },
    dependentOptions: { none: "Sin dependientes (0)", one_two: "1–2 dependientes (+1 mes)", three_plus: "3+ dependientes (+2 meses)" },
    labels: {
      currency: "Moneda", quickPreset: "Perfil Rápido", monthlyExpenses: "Gastos Básicos Mensuales", currentSavings: "Ahorro de Emergencia Actual",
      monthlyContribution: "Aportación Mensual", hysaApyPct: "Rentabilidad Cuenta Remunerada (%)", checkingApyPct: "Rentabilidad Cuenta Corriente (%)",
      incomeStability: "Estabilidad Laboral", dependents: "Personas a Cargo", housingType: "Tipo de Vivienda", targetMonths: "Meses de Cobertura Deseados", taxRatePct: "Tipo Impositivo IRPF (%)"
    },
    results: {
      runwayMonths: "Meses de Maniobra", runwayDays: "Días Estimados de Resistencia", runwayStatus: "Nivel de Seguridad", targetSafetyNet: "Fondo Objetivo Total",
      savingsShortfall: "Diferencia Pendiente", timeToGoal: "Meses para la Meta", interestEarnedSaving: "Intereses Durante el Ahorro", hysaExtraEarnings: "Ganancia Extra Remunerada (5 años)",
      tier1Checking: "Nivel 1: Cuenta Corriente Inmediata", tier2Hysa: "Nivel 2: Cuenta Remunerada Líquida", tier3ShortCd: "Nivel 3: Depósitos a Corto Plazo", progressToGoal: "Progreso hacia la Meta"
    },
    statuses: { critical: "Crítico (< 1 mes)", vulnerable: "Vulnerable (1–3 meses)", healthy: "Saludable (3–6 meses)", robust: "Robusto (6–12 meses)", surplus: "Excedente (> 12 meses)" },
    subroutes: {
      runway: { title: "Calculadora de Maniobra de Emergencia | Functivo", heading: "Calculadora de Fondo de Maniobra en Efectivo", intro: "Calcula con exactitud cuántos días, semanas y meses cubrirán tus ahorros líquidos tus gastos esenciales." },
      "target-months": { title: "Calculadora de Meta de Fondo de Emergencia | Functivo", heading: "Calculadora Personalizada de Fondo de Emergencia", intro: "Define tu reserva ideal (3, 6, 9 o 12 meses) según tu estabilidad profesional, cargas familiares y vivienda." },
      "hysa-growth": { title: "Cuenta Remunerada vs Cuenta Corriente | Functivo", heading: "Crecimiento en Cuenta Remunerada vs. Corriente", intro: "Compara el interés compuesto y la protección contra la inflación al guardar tu colchón en una cuenta remunerada." },
      "tiered-strategy": { title: "Estrategia de Reserva en 3 Niveles | Functivo", heading: "Estrategia de Asignación de Reserva en 3 Niveles", intro: "Organiza tu dinero entre liquidez inmediata, cuenta de alta rentabilidad y letras del tesoro a corto plazo." }
    },
    howToTitle: "Cómo crear y gestionar tu fondo de emergencia",
    howToSteps: [
      "Audita tus gastos básicos esenciales (alquiler/hipoteca, facturas, comida, seguros y cuotas de deuda).",
      "Calcula tu margen actual y selecciona una meta de 3 a 12 meses según tu estabilidad de ingresos.",
      "Coloca un mes de gastos en tu cuenta corriente habitual y el resto en una cuenta remunerada.",
      "Programa una transferencia periódica el día del cobro de tu nómina hasta completar el 100% de la reserva."
    ],
    faqTitle: "Preguntas frecuentes sobre fondos de emergencia",
    faqs: [
      { question: "¿Cuántos meses de gastos debo tener en el fondo de emergencia?", answer: "La regla general recomienda de 3 a 6 meses de gastos básicos para asalariados estables, elevándose a 9 o 12 meses para autónomos, comerciales y emprendedores." },
      { question: "¿Dónde debo guardar el fondo de emergencia?", answer: "Guarda un mes de gastos en tu cuenta corriente habitual para imprevistos inmediatos y el resto en una cuenta remunerada garantizada por el Fondo de Garantía de Depósitos." },
      { question: "¿Pago deudas caras o creo primero el fondo de emergencia?", answer: "Crea primero un fondo inicial de un mes de gastos (1.000 € a 3.000 €) para no endeudarte ante imprevistos, luego salda tarjetas caras y después completa el fondo." },
      { question: "¿Qué se considera una emergencia real?", answer: "Pérdida de empleo, urgencias médicas, averías graves del vehículo de trabajo o daños urgentes en el hogar. Vacaciones y regalos no son emergencias." },
      { question: "¿Puedo invertir mi fondo de emergencia en bolsa o fondos indexados?", answer: "No se recomienda, ya que la bolsa puede caer un 30% o 40% en recesiones, coincidiendo con despidos. El fondo busca preservar capital y liquidez, no rentabilidad." }
    ]
  },
  retirementFire: {
    navName: "Planificador de Jubilación e Independencia (FIRE)",
    shortDesc: "Calcula tu número FIRE, años para la jubilación anticipada, tasa de retiro seguro y modelos Coast, Lean y Fat FIRE.",
    seoTitle: "Planificador de Jubilación y FIRE | Functivo",
    seoDescription: "Calcula tu número FIRE con la tasa de retiro seguro y la regla del 25x, y proyecta años para la independencia financiera con Coast y Lean FIRE.",
    badge: "Mejorado · Independencia Financiera",
    heading: "Planificador de Jubilación e Independencia Financiera (FIRE)",
    subtitle: "Modela tu camino a la libertad financiera con interés compuesto real, pruebas de estrés de retiro seguro y análisis Coast FIRE.",
    lastUpdatedLabel: "Parámetros actualizados",
    privacyNote: "Los cálculos se realizan en tu navegador y no se guardan en ningún servidor externo.",
    saveLocalLabel: "Guardar mis datos en este dispositivo",
    shareLabel: "Compartir Plan",
    copiedLabel: "Enlace copiado",
    resetLabel: "Restablecer",
    exportCsvLabel: "Exportar Plan CSV",
    tabs: { "fire-number": "Número FIRE", "coast-fire": "Coast FIRE", "lean-fat": "Lean vs. Fat FIRE", drawdown: "Retiro y Duración" },
    presets: { young_accumulator: "Joven Ahorrador (28 años, $2.2k/mes)", mid_career_family: "Familia Intermedia (38 años, $3.5k/mes)", coast_fire_achiever: "Hito Coast FIRE (32 años)" },
    labels: {
      currency: "Moneda", quickPreset: "Perfil Rápido", currentAge: "Edad Actual", retAge: "Edad Deseada de Jubilación",
      inv: "Patrimonio Invertido Actual", exp: "Gastos Anuales en Jubilación", sav: "Inversión Mensual",
      ret: "Rentabilidad Real Anual (% tras inflación)", swr: "Tasa de Retiro Seguro (%)",
      inf: "Inflación Estimada (%)", horiz: "Horizonte de Retiro (Años)"
    },
    results: {
      nest: "Patrimonio FIRE Objetivo", mult: "Múltiplo de Gastos Anuales", yrs: "Años Faltantes para FIRE",
      targetAge: "Edad Estimada de Jubilación", contrib: "Capital Total Aportado", gains: "Ganancias por Interés Compuesto",
      coastNum: "Meta Coast FIRE a Día de Hoy", coastStat: "Estado Coast FIRE", lean: "Meta Lean FIRE Austero (75%)",
      reg: "Meta Regular FIRE Estándar (100%)", fat: "Meta Fat FIRE Abundante (150%)",
      barista: "Meta Barista FIRE Parcial (50%)", drawSurv: "Años de Supervivencia del Fondo"
    },
    subroutes: {
      "fire-number": { title: "Calculadora Número FIRE: Regla del 4% | Functivo", heading: "Calculadora de Número FIRE y Tasa de Retiro Seguro", intro: "Calcula tu capital necesario para la libertad financiera con la regla de 25 veces gastos o tasas del 3% al 5%." },
      "coast-fire": { title: "Calculadora Coast FIRE y Crecimiento | Functivo", heading: "Hito Coast FIRE y Crecimiento Compuesto", intro: "Descubre cuánto capital necesitas hoy para que el interés compuesto financie tu jubilación sin aportar más." },
      "lean-vs-fat": { title: "Comparativa de Estilos FIRE: Lean vs Fat | Functivo", heading: "Comparativa de Niveles Lean, Regular, Fat y Barista", intro: "Compara cuatro presupuestos de estilo de vida para ver cómo influyen tus gastos en la fecha de retiro." },
      "withdrawal-strategy": { title: "Desinversión Segura y Duración del Fondo | Functivo", heading: "Prueba de Estrés de Retiro y Desinversión", intro: "Simula el calendario de retiros ajustado a la inflación para verificar si tu cartera durará 30 a 50 años." }
    },
    howToTitle: "Cómo planificar tu independencia financiera y FIRE",
    howToSteps: [
      "Estima tus gastos anuales proyectados en jubilación valorados en moneda de hoy.",
      "Divide tus gastos anuales entre tu tasa de retiro seguro (por ejemplo 4% = multiplicar por 25) para obtener tu fondo meta.",
      "Invierte mensualmente en fondos indexados globales de bajo coste (acciones y bonos).",
      "Sigue de cerca tu hito Coast FIRE para saber cuándo tu jubilación básica ya está garantizada matemáticamente."
    ],
    faqTitle: "Preguntas frecuentes sobre jubilación y movimiento FIRE",
    faqs: [
      { question: "¿Qué es la regla del 4% de FIRE?", answer: "Surgida del Estudio Trinity, establece que retirando el 4% en el primer año y ajustando por inflación, una cartera diversificada dura 30 años con más del 95% de probabilidad." },
      { question: "¿Es segura la tasa del 4% para jubilaciones de 40 o 50 años?", answer: "Para plazos muy largos, se recomienda una tasa más prudente entre 3.25% y 3.5% (multiplicar gastos anuales por 28 a 31) o flexibilidad en años bajistas." },
      { question: "¿Qué significa Coast FIRE?", answer: "Es alcanzar a una edad temprana una cantidad que, sin aportar un céntimo más, crecerá por interés compuesto hasta cubrir tu jubilación tradicional a los 65." },
      { question: "¿Cuál es la diferencia entre Lean FIRE y Fat FIRE?", answer: "Lean FIRE cubre solo gastos esenciales con un presupuesto bajo; Fat FIRE permite un estilo de vida desahogado con viajes y ocio sin restricciones." },
      { question: "¿Debo incluir mi vivienda habitual en mi número FIRE?", answer: "Normalmente no, porque tu casa no genera liquidez mensual para pagar comida, energía y suministros, salvo que planees mudarte o venderla." }
    ]
  },
  highYieldSavings: {
    navName: "Cuenta Remunerada vs. Banco Tradicional",
    shortDesc: "Compara los intereses ganados en cuentas remuneradas frente a cuentas tradicionales, incluyendo impuestos y capitalización."
  },
  downPaymentGoal: {
    navName: "Objetivo de Ahorro para Entrada de Vivienda",
    shortDesc: "Calcula el efectivo necesario para comprar casa (entrada y gastos) y proyecta el tiempo de ahorro en cuenta remunerada."
  }
};
writeBundle("es", ES_BUNDLE);

console.log("Spanish written.");
