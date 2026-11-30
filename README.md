# Pastelería Mil Sabores

Tienda online de pastelería con panel de administración, desarrollada para la asignatura **DSY1104 Desarrollo FullStack II** (Duoc UC).

En la Evaluación Parcial 1 el proyecto se construyó con HTML, CSS y JavaScript. En la Evaluación Parcial 2 se migró a **React + TypeScript**, con componentes reutilizables, navegación con React Router, diseño responsivo con Bootstrap y pruebas unitarias. En la Evaluación Parcial 3 se integró con un **backend en Spring Boot** mediante una API REST, con autenticación por token JWT, roles y compra con boleta.

Este repositorio contiene el frontend. El backend está en un repositorio aparte: [pasteleria-backend](https://github.com/fernaanndo/pasteleria-backend).

> La versión HTML de la Evaluación 1 está disponible en el tag [`ea1-final`](https://github.com/fernaanndo/pagina-pasteleria/tree/ea1-final).

## Integrantes

- Fernando Catalán
- Felipe Cassaretto

## Tecnologías

| Área | Herramienta |
|---|---|
| Framework | React 19 + TypeScript (con React Compiler) |
| Build | Vite |
| Navegación | React Router |
| Estilos | Bootstrap 5 + CSS propio |
| Pruebas | Vitest + Testing Library + jsdom |
| Cobertura | @vitest/coverage-v8 |
| Comunicación | API REST con `fetch` |
| Sesión | Token JWT guardado en localStorage |
| Persistencia | Base de datos del backend; el carrito queda en localStorage |

## Requisitos

- Node.js 20 o superior
- npm

## Instalación y uso

```bash
git clone https://github.com/fernaanndo/pagina-pasteleria.git
cd pagina-pasteleria
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Conexión con el backend

La configuración está en el archivo `.env`, que no se sube al repositorio. Créalo a partir del ejemplo:

```bash
cp .env.example .env
```

| Variable | Valor por defecto | Significado |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080/api/v1` | Dirección de la API del backend |
| `VITE_USE_MOCK` | `true` | `true`: datos simulados en localStorage, sin backend. `false`: usa el backend real |

Después de cambiar el `.env` hay que reiniciar `npm run dev`.

- **Modo simulado (`true`):** sirve para desarrollar y probar la interfaz sin tener el backend levantado. Los servicios imitan las respuestas y los errores de la API.
- **Modo real (`false`):** requiere el backend corriendo en la dirección de `VITE_API_URL`, con CORS habilitado para `http://localhost:5173`.

Las páginas no llaman a la API directamente: usan los servicios de `src/services/`, y todos pasan por `api.ts`, que agrega el token a cada petición y convierte los errores del backend en mensajes.

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta el servidor de desarrollo |
| `npm run build` | Revisa los tipos con TypeScript y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Ejecuta las pruebas en modo watch |
| `npm run coverage` | Ejecuta las pruebas una vez y genera el reporte de cobertura en `coverage/index.html` |

## Estructura del proyecto

```
src/
  components/  Componentes reutilizables (Navbar, ProductoCard, TablaProductos...)
  context/     Estado global del carrito y de la sesión (CarritoProvider, AuthProvider y sus hooks)
  data/        Datos iniciales (productos, usuarios, regiones, blogs)
  services/    Comunicación con la API (api.ts y un servicio por recurso) y datos simulados (storage.ts)
  types/       Interfaces de TypeScript (Producto, Usuario, Blog, ItemCarrito...)
  utils/       Validadores y lógica del carrito y de los formularios
  layouts/     TiendaLayout y AdminLayout (partes comunes de cada sección)
  pages/
    tienda/    Páginas públicas de la tienda
    admin/     Páginas del panel de administración
  styles/      Estilos globales, de la tienda y del admin
```

Cada componente tiene su prueba en el mismo directorio, con el nombre `Componente.test.tsx`.

## Rutas

### Tienda

| Ruta | Página |
|---|---|
| `/` | Inicio |
| `/productos` | Catálogo de productos |
| `/productos/:codigo` | Detalle de producto |
| `/carrito` | Carrito de compras |
| `/compra-exitosa` | Boleta de la compra recién realizada |
| `/login` | Inicio de sesión |
| `/registro` | Registro de usuario |
| `/nosotros` | Nosotros |
| `/contacto` | Contacto |
| `/blogs` | Blogs |
| `/blogs/:id` | Detalle de blog |

### Administración

Estas rutas están protegidas: sin sesión redirigen a `/login`, y cada una exige el rol indicado.

| Ruta | Página | Roles |
|---|---|---|
| `/admin` | Dashboard | Administrador |
| `/admin/productos` | Listado de productos | Administrador, Vendedor |
| `/admin/productos/nuevo` | Crear producto | Administrador |
| `/admin/productos/:codigo/editar` | Editar producto | Administrador |
| `/admin/ordenes` | Listado de órdenes | Administrador, Vendedor |
| `/admin/ordenes/:id` | Detalle de una orden | Administrador, Vendedor |
| `/admin/usuarios` | Listado de usuarios | Administrador |
| `/admin/usuarios/nuevo` | Crear usuario | Administrador |
| `/admin/usuarios/:run/editar` | Editar usuario | Administrador |

## Roles

| Rol | Acceso |
|---|---|
| Cliente | La tienda, el carrito y la compra |
| Vendedor | La tienda, más la lista de productos y las órdenes del panel, solo lectura |
| Administrador | Todo el sistema |

El componente `RutaProtegida` aplica estas reglas en las rutas, y los menús y botones se muestran según el rol. El backend valida lo mismo en cada petición.

## Usuarios de prueba

Son los mismos en modo simulado (`src/data/usuarios.ts`) y en el backend, que los carga al arrancar por primera vez:

| Correo | Contraseña | Rol |
|---|---|---|
| ana.perez@duoc.cl | admin123 | Administrador |
| carlos.munoz@profesor.duoc.cl | vende123 | Vendedor |
| maria.gonzalez@gmail.com | cliente1 | Cliente |

## Pruebas

Las pruebas usan **Vitest** y **Testing Library**, según lo visto en clases. Cubren:

- **Renderizado:** los componentes muestran los datos recibidos.
- **Renderizado condicional:** por ejemplo, los mensajes de error aparecen solo cuando corresponde.
- **Props:** los componentes usan correctamente las propiedades que reciben.
- **Estado:** los formularios actualizan su estado al escribir.
- **Eventos:** los clics y envíos ejecutan la acción esperada.
- **Mocks:** `vi.fn()` para funciones y `vi.spyOn` para `localStorage`.
- **Sesión y roles:** inicio de sesión, token vencido, rutas protegidas y vistas según el rol.
- **Compra:** descuento de stock, carrito vacío tras comprar y error por stock insuficiente.

Las pruebas siempre corren en modo simulado (lo fija `vite.config.ts`), así que no necesitan el backend.

Para ver la cobertura:

```bash
npm run coverage
```

Después, abre `coverage/index.html` en el navegador.
