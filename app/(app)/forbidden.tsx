import { LockKey } from '@phosphor-icons/react/dist/ssr';

// Estado "sin permiso" (ADR-067): se muestra cuando un loader o una página
// llama a forbidden() porque el backend respondió 403.
export default function SinPermiso() {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center py-16 gap-3 text-center"
    >
      <LockKey size={32} weight="regular" className="text-grafito" aria-hidden />
      <h1 className="font-display text-xl font-semibold text-tinta">
        No tiene permiso para ver esta sección
      </h1>
      <p className="text-sm text-grafito max-w-md">
        Su rol no incluye este permiso. Si lo necesita, pídale al administrador de la empresa que
        revise su rol.
      </p>
    </div>
  );
}
