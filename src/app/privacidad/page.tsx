import type { Metadata } from "next";
import { siteConfig } from "@/config";
import { Card, Page } from "@/components/Card";

export const metadata: Metadata = { title: "Información sobre privacidad" };

export default function Privacidad() {
  const mail = (
    <a className="underline underline-offset-2" href={`mailto:${siteConfig.contactEmail}`}>
      {siteConfig.contactEmail}
    </a>
  );

  return (
    <Page>
      <Card>
        <h1 className="text-2xl sm:text-3xl">Información sobre privacidad</h1>

        <div className="mt-6 space-y-6 [&_h2]:mb-1 [&_h2]:text-lg">
          <section>
            <h2>Responsable del tratamiento</h2>
            <p>
              {siteConfig.controller.charAt(0).toUpperCase() + siteConfig.controller.slice(1)}.
              Contacto del estudio y para cuestiones de protección de datos: {mail}.
            </p>
          </section>

          <section>
            <h2>Qué datos recogemos</h2>
            <p>
              Las respuestas del cuestionario (sobre la gestión del almacén de su empresa), el nombre
              y cargo de la persona que lo rellena y el nombre de la empresa asociado a su enlace
              personal. Conservamos además el nombre y el email de contacto de la empresa con los que
              le hicimos llegar el enlace. No recogemos datos con fines publicitarios.
            </p>
          </section>

          <section>
            <h2>Para qué los usamos</h2>
            <p>
              Para realizar un estudio sobre la gestión de almacenes en pymes y analizar de forma
              agregada las necesidades del sector. No se utilizarán para otros fines.
            </p>
          </section>

          <section>
            <h2>Base jurídica</h2>
            <p>
              Su consentimiento, que se da al marcar la casilla antes de enviar el cuestionario y que
              puede retirar en cualquier momento escribiendo a {mail}.
            </p>
          </section>

          <section>
            <h2>Conservación</h2>
            <p>
              Conservaremos sus respuestas durante {siteConfig.retention} desde que las envía.
              Pasado ese plazo se eliminarán.
            </p>
          </section>

          <section>
            <h2>Quién más accede a los datos</h2>
            <p>
              Para almacenar las respuestas y alojar esta web utilizamos proveedores tecnológicos
              (Google, para la hoja de cálculo donde se guardan las respuestas, y Vercel, para el
              alojamiento de la web), que tratan los datos por cuenta del responsable. Esto puede
              implicar transferencias internacionales de datos, con las garantías previstas en el
              Reglamento General de Protección de Datos. No cedemos sus datos a otras empresas.
            </p>
          </section>

          <section>
            <h2>Sus derechos</h2>
            <p>
              Puede solicitar el acceso, la rectificación, la supresión, la oposición, la limitación
              del tratamiento y la portabilidad de sus datos, y retirar su consentimiento, escribiendo
              a {mail}. También puede presentar una reclamación ante la Agencia Española de
              Protección de Datos (www.aepd.es).
            </p>
          </section>
        </div>
      </Card>
    </Page>
  );
}
