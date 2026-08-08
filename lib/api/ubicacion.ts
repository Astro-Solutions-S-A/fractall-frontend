export interface Provincia {
  codigo: string;
  nombre: string;
}

export interface Canton {
  provinciaCodigo: string;
  codigo: string;
  nombre: string;
}

export interface Distrito {
  provinciaCodigo: string;
  cantonCodigo: string;
  codigo: string;
  nombre: string;
}

// ---------------------------------------------------------------------------
// Fetchers — BFF pattern; browser calls Route Handler, never el backend directamente
// ---------------------------------------------------------------------------

export async function listarProvincias(): Promise<Provincia[]> {
  const res = await fetch('/api/catalogo/ubicacion/provincias');
  if (!res.ok) throw new Error(`Error al listar provincias: ${res.status}`);
  return res.json();
}

export async function listarCantones(provinciaCodigo: string): Promise<Canton[]> {
  const res = await fetch(
    `/api/catalogo/ubicacion/provincias/${encodeURIComponent(provinciaCodigo)}/cantones`
  );
  if (!res.ok) throw new Error(`Error al listar cantones: ${res.status}`);
  return res.json();
}

export async function listarDistritos(
  provinciaCodigo: string,
  cantonCodigo: string
): Promise<Distrito[]> {
  const res = await fetch(
    `/api/catalogo/ubicacion/cantones/${encodeURIComponent(provinciaCodigo)}/${encodeURIComponent(cantonCodigo)}/distritos`
  );
  if (!res.ok) throw new Error(`Error al listar distritos: ${res.status}`);
  return res.json();
}
