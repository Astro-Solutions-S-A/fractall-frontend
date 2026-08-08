'use client';
import { useEffect, useState } from 'react';
import {
  listarProvincias,
  listarCantones,
  listarDistritos,
  type Provincia,
  type Canton,
  type Distrito,
} from '@/lib/api/ubicacion';

// Carga provincias/cantones/distritos en cascada según los códigos
// actualmente seleccionados — para alimentar los 3 combos del bloque de
// ubicación (provincia → cantón → distrito) en los formularios de cliente
// y de datos fiscales de la empresa.
export function useUbicacionCascada(codigoProvincia: string, codigoCanton: string) {
  const [provincias, setProvincias] = useState<Provincia[]>([]);
  const [cantones, setCantones] = useState<Canton[]>([]);
  const [distritos, setDistritos] = useState<Distrito[]>([]);

  useEffect(() => {
    listarProvincias()
      .then(setProvincias)
      .catch(() => setProvincias([]));
  }, []);

  useEffect(() => {
    if (!codigoProvincia) {
      setCantones([]);
      return;
    }
    listarCantones(codigoProvincia)
      .then(setCantones)
      .catch(() => setCantones([]));
  }, [codigoProvincia]);

  useEffect(() => {
    if (!codigoProvincia || !codigoCanton) {
      setDistritos([]);
      return;
    }
    listarDistritos(codigoProvincia, codigoCanton)
      .then(setDistritos)
      .catch(() => setDistritos([]));
  }, [codigoProvincia, codigoCanton]);

  return { provincias, cantones, distritos };
}
