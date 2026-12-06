import { useId } from 'react';

// Campo de formulario con etiqueta, y mensaje de error asociado para lectores de pantalla.
export default function Campo({ etiqueta, error, multilinea = false, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;
  const Control = multilinea ? 'textarea' : 'input';
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <Control id={id} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? errorId : undefined} {...props} />
      {error && (
        <p id={errorId} className="campo-error">
          {error}
        </p>
      )}
    </div>
  );
}
