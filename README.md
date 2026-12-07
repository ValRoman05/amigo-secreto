# Amigo Secreto 2026

Intercambio navideño para Valentina, Leonel, Victoria, Cristhian, Valeria, Rober y Rigoberto. El presupuesto de cada regalo es de **$10 USD**. Nadie queda consigo mismo ni con su pareja.

## Ejecutar en local

1. Instala [Node.js](https://nodejs.org/) 20 o superior.
2. En esta carpeta:

```bash
npm install
```

3. Copia el ejemplo de entorno y pon un secreto propio (el repositorio ya puede traer un `.env` local):

```bash
copy .env.example .env
```

En `.env`:

- `SESSION_SECRET`: al menos 32 caracteres, aleatorio. Firma la cookie de sesión con HMAC-SHA256.
- `COOKIE_NAME`: nombre de la cookie. Por defecto `amigo_secreto_session`.
- `DATABASE_URL`: cadena de conexión de Postgres. En Neon se copia desde el panel del proyecto.

4. Arranca la aplicación:

```bash
npm run dev
```

5. Abre http://localhost:5173

Los perfiles y el sorteo viven en Postgres. En local y en la web se usa la misma `DATABASE_URL` de Neon. Sin esa cadena, la aplicación no puede abrir la base.

## Cómo se usa

1. Cada persona elige su nombre (solo aparecen los que faltan) y deja lo que debe saber su amigo secreto.
2. En el **lobby** se ve quién ya está. El botón de la ruleta permanece apagado hasta que estén los 7.
3. Al registrarse la séptima persona, el servidor guarda una asignación válida.
4. Cada quien entra a **Ruleta** y pulsa **Girar**. La animación dura 5 segundos y abre la ficha del amigo secreto.
5. **Mi amigo** conserva esa ficha y permite corregir lo que lee tu amigo secreto.
6. **Salir** borra la cookie de sesión.

Opcional: copia `spin.mp3` y `reveal.mp3` dentro de `static/sounds/`. Si no están, la ruleta funciona igual.

## Comprobar el sorteo

```bash
npm run verificar-sorteo
```

Genera 400 asignaciones de prueba y confirma que nadie se saca a sí mismo ni a su pareja, y que cada persona da y recibe un solo regalo.
