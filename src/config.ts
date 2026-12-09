/** Datos del sitio. */
export const siteConfig = {
  studyName: "Estudio sobre la gestión de almacenes en pymes",
  formName: "Cuestionario de gestión de almacén",
  /**
   * Nombre que se muestra en la cabecera de todas las páginas (opcional: si está vacío no se
   * muestra). Se define con NEXT_PUBLIC_ORG_NAME. Úsalo solo si la institución autoriza que el
   * estudio se presente con su nombre.
   */
  organization: process.env.NEXT_PUBLIC_ORG_NAME ?? "",
  /** Responsable del tratamiento de datos (aviso de privacidad). */
  controller: "la Universidad Politécnica de Madrid (UPM)",
  /** Email de contacto del estudio y para ejercer derechos de protección de datos. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "estudiantes.upm.almacenes@gmail.com",
  estimatedMinutes: 15,
  /** Plazo de conservación de las respuestas. */
  retention: "un mes",
};
