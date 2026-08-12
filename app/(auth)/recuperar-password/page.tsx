import { FormularioRecuperar } from './formulario-recuperar';

export default function RecuperarPasswordPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold text-tinta">Recuperar contraseña</h1>
        <p className="text-sm text-grafito">
          Ingresá tu correo y te enviamos instrucciones para restablecer tu contraseña.
        </p>
      </div>
      <FormularioRecuperar />
    </div>
  );
}
