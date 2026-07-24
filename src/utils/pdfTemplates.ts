import { Bitacora } from "../types/bitacora";

export interface BitacoraPdf extends Bitacora {
  nombreConductor: string;
  vehiculoDescripcion: string;
}

export interface ReporteResumenPdf {
  totalViajes: number;
  enCurso: number;
  finalizados: number;
  topConductores: { nombre: string; viajes: number }[];
  topVehiculos: { descripcion: string; viajes: number }[];
}

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const formatDate = (ts: any | null) => {
  if (!ts || !("seconds" in ts)) return "-";
  return new Date(ts.seconds * 1000).toLocaleString("es-BO");
};

const today = () => new Date().toLocaleString("es-BO");

const formatCurrencyBs = (value: number | null | undefined) => {
  if (value == null) return "-";
  return `Bs ${Number(value).toFixed(2)}`;
};

const formatKm = (value: number | null | undefined) => {
  if (value == null) return "-";
  return `${Number(value).toLocaleString("es-BO")} km`;
};

const kmRecorridos = (bitacora: BitacoraPdf) => {
  if (bitacora.kmFin == null) return null;
  return Math.max(0, Number(bitacora.kmFin) - Number(bitacora.kmInicio));
};

const yesNo = (value?: boolean) => (value ? "Si" : "No");

const checklistCompleto = (bitacora: BitacoraPdf) =>
  Boolean(
    bitacora.checklistSalida?.licenciaVigente &&
      bitacora.checklistSalida?.herramientasAccesorios &&
      bitacora.checklistSalida?.inspeccionTecnica &&
      bitacora.checklistSalida?.buenEstadoVehiculo
  );

const estadoBadge = (estadoViaje: Bitacora["estadoViaje"]) => {
  const estado = estadoViaje === "enCurso" ? "EN CURSO" : "FINALIZADO";
  const badgeClass = estadoViaje === "enCurso" ? "warn" : "ok";
  return `<span class="badge ${badgeClass}">${estado}</span>`;
};

const emptyRow = (cols: number, text = "Sin registros para mostrar") =>
  `<tr><td colspan="${cols}" class="empty">${escapeHtml(text)}</td></tr>`;

const baseStyles = `
  @page { margin: 24px; }
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 10.5px; line-height: 1.35; }
  .header { border-bottom: 3px solid #047857; padding-bottom: 12px; margin-bottom: 16px; }
  .brand { font-size: 12px; font-weight: 700; color: #047857; text-transform: uppercase; letter-spacing: .6px; }
  h1 { font-size: 22px; margin: 5px 0 4px; }
  h2 { font-size: 14px; margin: 18px 0 8px; color: #0f172a; }
  h3 { font-size: 12px; margin: 0 0 8px; color: #0f172a; }
  .muted { color: #64748b; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .box { border: 1px solid #cbd5e1; border-radius: 7px; padding: 9px; background: #f8fafc; break-inside: avoid; }
  .label { color: #64748b; font-size: 8px; text-transform: uppercase; font-weight: 700; margin-bottom: 3px; }
  .value { font-size: 11px; font-weight: 700; }
  .note { white-space: pre-wrap; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; page-break-inside: auto; }
  tr { page-break-inside: avoid; page-break-after: auto; }
  th, td { border: 1px solid #cbd5e1; padding: 5px; text-align: left; vertical-align: top; }
  th { background: #ecfdf5; color: #065f46; font-size: 8px; text-transform: uppercase; }
  td { font-size: 9px; }
  .small td, .small th { font-size: 8px; padding: 4px; }
  .badge { display: inline-block; border-radius: 999px; padding: 3px 7px; font-size: 8px; font-weight: 700; white-space: nowrap; }
  .ok { background: #dcfce7; color: #166534; }
  .warn { background: #fef3c7; color: #92400e; }
  .empty { color: #64748b; text-align: center; padding: 12px; }
  .record { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; margin: 10px 0; break-inside: avoid; }
  .record-head { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
  .record-title { font-size: 12px; font-weight: 700; }
  .footer { margin-top: 22px; padding-top: 10px; border-top: 1px solid #cbd5e1; color: #64748b; font-size: 8px; }
`;

const doc = (title: string, body: string) => `
  <html>
    <head>
      <meta charset="utf-8" />
      <title>${escapeHtml(title)}</title>
      <style>${baseStyles}</style>
    </head>
    <body>${body}</body>
  </html>
`;

const renderFiltros = ({
  fechaDesde,
  fechaHasta,
  conductor,
  vehiculo,
}: {
  fechaDesde?: string;
  fechaHasta?: string;
  conductor: string;
  vehiculo: string;
}) => `
  <div class="grid-4">
    <div class="box"><div class="label">Fecha desde</div><div class="value">${escapeHtml(fechaDesde || "Todas")}</div></div>
    <div class="box"><div class="label">Fecha hasta</div><div class="value">${escapeHtml(fechaHasta || "Todas")}</div></div>
    <div class="box"><div class="label">Conductor / persona</div><div class="value">${escapeHtml(conductor)}</div></div>
    <div class="box"><div class="label">Vehiculo</div><div class="value">${escapeHtml(vehiculo)}</div></div>
  </div>
`;

const renderResumenViajes = (bitacoras: BitacoraPdf[]) => {
  const totalKm = bitacoras.reduce((sum, bitacora) => sum + (kmRecorridos(bitacora) ?? 0), 0);
  const totalCombustible = bitacoras.reduce(
    (sum, bitacora) => sum + Number(bitacora.combustibleMonto ?? 0),
    0
  );
  const finalizados = bitacoras.filter((bitacora) => bitacora.estadoViaje === "finalizado").length;
  const enCurso = bitacoras.filter((bitacora) => bitacora.estadoViaje === "enCurso").length;

  return `
    <div class="grid-4">
      <div class="box"><div class="label">Total de viajes</div><div class="value">${bitacoras.length}</div></div>
      <div class="box"><div class="label">Finalizados</div><div class="value">${finalizados}</div></div>
      <div class="box"><div class="label">En curso</div><div class="value">${enCurso}</div></div>
      <div class="box"><div class="label">Km recorridos</div><div class="value">${formatKm(totalKm)}</div></div>
      <div class="box"><div class="label">Combustible registrado</div><div class="value">${formatCurrencyBs(totalCombustible)}</div></div>
      <div class="box"><div class="label">Con checklist completo</div><div class="value">${bitacoras.filter(checklistCompleto).length}</div></div>
      <div class="box"><div class="label">Con factura</div><div class="value">${bitacoras.filter((b) => Boolean(b.combustibleFactura?.trim())).length}</div></div>
      <div class="box"><div class="label">Generado</div><div class="value">${escapeHtml(today())}</div></div>
    </div>
  `;
};

const renderDetalleRows = (bitacoras: BitacoraPdf[]) =>
  bitacoras
    .map((bitacora, index) => {
      const recorrido = kmRecorridos(bitacora);
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(formatDate(bitacora.fechaSalida))}</td>
          <td>${escapeHtml(formatDate(bitacora.fechaLlegada))}</td>
          <td>${escapeHtml(bitacora.nombreConductor)}</td>
          <td>${escapeHtml(bitacora.vehiculoDescripcion)}</td>
          <td>${escapeHtml(bitacora.destino || "-")}</td>
          <td>${escapeHtml(bitacora.motivo)}</td>
          <td>${escapeHtml(formatKm(bitacora.kmInicio))}</td>
          <td>${escapeHtml(formatKm(bitacora.kmFin))}</td>
          <td>${escapeHtml(recorrido == null ? "-" : formatKm(recorrido))}</td>
          <td>${escapeHtml(formatCurrencyBs(bitacora.combustibleMonto))}</td>
          <td>${escapeHtml(bitacora.combustibleFactura || "-")}</td>
          <td>${estadoBadge(bitacora.estadoViaje)}</td>
        </tr>
      `;
    })
    .join("");

const renderDetalleTable = (bitacoras: BitacoraPdf[]) => `
  <table class="small">
    <thead>
      <tr>
        <th>#</th>
        <th>Salida</th>
        <th>Llegada</th>
        <th>Conductor</th>
        <th>Vehiculo</th>
        <th>Destino</th>
        <th>Motivo</th>
        <th>Km inicial</th>
        <th>Km final</th>
        <th>Recorrido</th>
        <th>Combustible</th>
        <th>Factura</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>${bitacoras.length ? renderDetalleRows(bitacoras) : emptyRow(13)}</tbody>
  </table>
`;

const renderBitacoraRecord = (bitacora: BitacoraPdf, index?: number) => {
  const recorrido = kmRecorridos(bitacora);
  return `
    <div class="record">
      <div class="record-head">
        <div>
          <div class="record-title">${index ? `${index}. ` : ""}${escapeHtml(bitacora.nombreConductor)}</div>
          <div class="muted">${escapeHtml(bitacora.vehiculoDescripcion)} | ID: ${escapeHtml(bitacora.id)}</div>
        </div>
        <div>${estadoBadge(bitacora.estadoViaje)}</div>
      </div>

      <div class="grid-4">
        <div class="box"><div class="label">Salida</div><div class="value">${escapeHtml(formatDate(bitacora.fechaSalida))}</div></div>
        <div class="box"><div class="label">Llegada</div><div class="value">${escapeHtml(formatDate(bitacora.fechaLlegada))}</div></div>
        <div class="box"><div class="label">Km inicial</div><div class="value">${escapeHtml(formatKm(bitacora.kmInicio))}</div></div>
        <div class="box"><div class="label">Km final</div><div class="value">${escapeHtml(formatKm(bitacora.kmFin))}</div></div>
        <div class="box"><div class="label">Km recorridos</div><div class="value">${escapeHtml(recorrido == null ? "-" : formatKm(recorrido))}</div></div>
        <div class="box"><div class="label">Combustible</div><div class="value">${escapeHtml(formatCurrencyBs(bitacora.combustibleMonto))}</div></div>
        <div class="box"><div class="label">Factura</div><div class="value">${escapeHtml(bitacora.combustibleFactura || "-")}</div></div>
        <div class="box"><div class="label">Terminos aceptados</div><div class="value">${yesNo(bitacora.aceptaTerminos)}</div></div>
      </div>

      <table>
        <tbody>
          <tr><th>Destino o lugar del viaje</th><td>${escapeHtml(bitacora.destino || "No registrado")}</td></tr>
          <tr><th>Motivo</th><td>${escapeHtml(bitacora.motivo || "-")}</td></tr>
          <tr><th>Actividad realizada</th><td class="note">${escapeHtml(bitacora.actividadRealizada || "No registrada")}</td></tr>
          <tr><th>Informe final</th><td class="note">${escapeHtml(bitacora.informeFinal || "No registrado")}</td></tr>
          <tr><th>Observaciones</th><td class="note">${escapeHtml(bitacora.observaciones || "Sin observaciones")}</td></tr>
          <tr><th>Acompanante interno</th><td>${escapeHtml(bitacora.acompananteInterno || "Ninguno")}</td></tr>
          <tr><th>Acompanante externo</th><td>${escapeHtml(bitacora.acompananteExterno || "Ninguno")}</td></tr>
        </tbody>
      </table>

      <table class="small">
        <thead>
          <tr>
            <th>Licencia vigente</th>
            <th>Herramientas y accesorios</th>
            <th>Inspeccion tecnica</th>
            <th>Buen estado del vehiculo</th>
            <th>Checklist completo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${yesNo(bitacora.checklistSalida?.licenciaVigente)}</td>
            <td>${yesNo(bitacora.checklistSalida?.herramientasAccesorios)}</td>
            <td>${yesNo(bitacora.checklistSalida?.inspeccionTecnica)}</td>
            <td>${yesNo(bitacora.checklistSalida?.buenEstadoVehiculo)}</td>
            <td>${checklistCompleto(bitacora) ? "Si" : "No"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
};

const groupBy = <T,>(items: T[], getKey: (item: T) => string) =>
  items.reduce<Record<string, T[]>>((acc, item) => {
    const key = getKey(item);
    acc[key] = acc[key] ?? [];
    acc[key].push(item);
    return acc;
  }, {});

const renderAgrupadoRows = (
  grupos: Record<string, BitacoraPdf[]>,
  labelHeader: string,
  nameOf: (bitacora: BitacoraPdf) => string
) => {
  const rows = Object.values(grupos)
    .map((items) => {
      const first = items[0];
      const km = items.reduce((sum, bitacora) => sum + (kmRecorridos(bitacora) ?? 0), 0);
      const combustible = items.reduce((sum, bitacora) => sum + Number(bitacora.combustibleMonto ?? 0), 0);
      return `
        <tr>
          <td>${escapeHtml(nameOf(first))}</td>
          <td>${items.length}</td>
          <td>${items.filter((b) => b.estadoViaje === "finalizado").length}</td>
          <td>${items.filter((b) => b.estadoViaje === "enCurso").length}</td>
          <td>${escapeHtml(formatKm(km))}</td>
          <td>${escapeHtml(formatCurrencyBs(combustible))}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <table>
      <thead>
        <tr>
          <th>${escapeHtml(labelHeader)}</th>
          <th>Viajes</th>
          <th>Finalizados</th>
          <th>En curso</th>
          <th>Km recorridos</th>
          <th>Combustible</th>
        </tr>
      </thead>
      <tbody>${rows || emptyRow(6)}</tbody>
    </table>
  `;
};

export const buildHistorialBitacorasPdf = ({
  bitacoras,
  fechaDesde,
  fechaHasta,
  conductor,
  vehiculo,
}: {
  bitacoras: BitacoraPdf[];
  fechaDesde?: string;
  fechaHasta?: string;
  conductor: string;
  vehiculo: string;
}) =>
  doc(
    "Historial de bitacoras vehiculares",
    `
      <div class="header">
        <div class="brand">Fundacion ACLO</div>
        <h1>Historial completo de viajes</h1>
        <div class="muted">Reporte generado desde la Bitacora Digital ACLO</div>
      </div>

      <h2>Filtros aplicados</h2>
      ${renderFiltros({ fechaDesde, fechaHasta, conductor, vehiculo })}

      <h2>Resumen del periodo</h2>
      ${renderResumenViajes(bitacoras)}

      <h2>Tabla general de viajes</h2>
      ${renderDetalleTable(bitacoras)}

      <h2>Detalle completo por viaje</h2>
      ${bitacoras.map((bitacora, index) => renderBitacoraRecord(bitacora, index + 1)).join("")}

      <div class="footer">Documento generado desde el sistema de Bitacora Digital ACLO.</div>
    `
  );

export const buildBitacoraIndividualPdf = (bitacora: BitacoraPdf) =>
  doc(
    `Bitacora ${bitacora.id}`,
    `
      <div class="header">
        <div class="brand">Fundacion ACLO</div>
        <h1>Bitacora vehicular completa</h1>
        <div class="muted">ID: ${escapeHtml(bitacora.id)} | Generado: ${escapeHtml(today())}</div>
      </div>

      ${renderBitacoraRecord(bitacora)}

      <h2>Constancia</h2>
      <div class="grid">
        <div class="box" style="height: 72px;"><div class="label">Firma conductor</div></div>
        <div class="box" style="height: 72px;"><div class="label">Revision administracion</div></div>
      </div>

      <div class="footer">Documento generado desde el sistema de Bitacora Digital ACLO.</div>
    `
  );

export const buildReporteEstadisticasPdf = ({
  resumen,
  bitacoras,
  fechaDesde,
  fechaHasta,
  conductor,
  vehiculo,
}: {
  resumen: ReporteResumenPdf;
  bitacoras: BitacoraPdf[];
  fechaDesde?: string;
  fechaHasta?: string;
  conductor: string;
  vehiculo: string;
}) => {
  const porConductor = groupBy(bitacoras, (bitacora) => bitacora.conductorId);
  const porVehiculo = groupBy(bitacoras, (bitacora) => bitacora.vehiculoId);

  return doc(
    "Reporte completo de viajes y personas",
    `
      <div class="header">
        <div class="brand">Fundacion ACLO</div>
        <h1>Reporte completo de viajes y personas</h1>
        <div class="muted">Generado: ${escapeHtml(today())}</div>
      </div>

      <h2>Filtros aplicados</h2>
      ${renderFiltros({ fechaDesde, fechaHasta, conductor, vehiculo })}

      <h2>Resumen operativo</h2>
      ${renderResumenViajes(bitacoras)}

      <h2>Conductores con mas viajes</h2>
      <table>
        <thead><tr><th>Conductor / persona</th><th>Viajes</th></tr></thead>
        <tbody>
          ${
            resumen.topConductores.length
              ? resumen.topConductores
                  .map((item) => `<tr><td>${escapeHtml(item.nombre)}</td><td>${item.viajes}</td></tr>`)
                  .join("")
              : emptyRow(2)
          }
        </tbody>
      </table>

      <h2>Vehiculos con mas viajes</h2>
      <table>
        <thead><tr><th>Vehiculo</th><th>Viajes</th></tr></thead>
        <tbody>
          ${
            resumen.topVehiculos.length
              ? resumen.topVehiculos
                  .map((item) => `<tr><td>${escapeHtml(item.descripcion)}</td><td>${item.viajes}</td></tr>`)
                  .join("")
              : emptyRow(2)
          }
        </tbody>
      </table>

      <h2>Detalle por conductor / persona</h2>
      ${renderAgrupadoRows(porConductor, "Conductor / persona", (bitacora) => bitacora.nombreConductor)}

      <h2>Detalle por vehiculo</h2>
      ${renderAgrupadoRows(porVehiculo, "Vehiculo", (bitacora) => bitacora.vehiculoDescripcion)}

      <h2>Listado completo de viajes incluidos</h2>
      ${renderDetalleTable(bitacoras)}

      <h2>Informacion completa de cada viaje</h2>
      ${bitacoras.map((bitacora, index) => renderBitacoraRecord(bitacora, index + 1)).join("")}

      <div class="footer">Documento generado desde el sistema de Bitacora Digital ACLO.</div>
    `
  );
};
