# MangaFlow - Frontend Web

Aplicación web de **MangaFlow**, plataforma de gestión y venta de mangas en formato físico y digital desarrollada con **React**, **TypeScript** y **Vite**, conectada a la arquitectura de microservicios de Spring Boot a través de un **API Gateway**.

* **Casa Matriz y Punto de Retiro:** Ahumada 85, Eurocentro, Santiago (Planta -1, Local 12).

---

## Tecnologías utilizadas

- **React 19** + **TypeScript**
- **Vite** (entorno de desarrollo y empaquetado de producción)
- **React Router DOM** (navegación SPA y rutas protegidas por rol)
- **CSS Modular / Diseño Responsivo** (tema oscuro personalizado)
- **Docker + Nginx** (despliegue contenedorizado en conjunto con el backend)

---

## Funcionalidades principales

| Módulo | Ruta | Descripción |
|---|---|---|
| **Inicio y Catálogo** | `/`, `/catalogo` | Exploración de mangas por demografía (`Shonen`, `Seinen`, `Shojo`, etc.), búsqueda, detalle de obra, cantidad de tomos, stock disponible y formatos físico/digital. |
| **Próximamente** | `/proximamente` | Vista previa de próximos lanzamientos y preventas del catálogo. |
| **Noticias** | `/noticias` | Publicación y lectura de novedades del mundo del manga/anime con carga de portadas y artículos completos. |
| **Comunidad** | `/comunidad` | Ranking de peticiones de mangas sugeridos por usuarios, sistema de votación (`Sí` / `No`) y comentarios en tiempo real. |
| **Carrito y Pedidos** | `/carrito`, `/cuenta` | Gestión de carrito de compras, historial de pedidos, seguimiento de estado y edición de perfil de usuario. |
| **Puntos y Descuentos** | `/puntos` | Consulta de puntos acumulados por compras y canje de beneficios/cupones (`DIGITAL_A_FISICO`). |
| **Contacto** | `/contacto` | Formulario de contacto y soporte conectado a `formularios-service`. |
| **Panel Administrador** | `/admin` | Gestión integral de mangas, stock, usuarios, pedidos, noticias, peticiones de comunidad y mensajes de contacto (roles `ADMINISTRADOR` / `OPERADOR`). |
| **Asistente Virtual P-KO** | Widget global | Chatbot interactivo conectado a `/mangas/pko/chat` que consulta precios, stock, tomos, recomendaciones y reglas de la tienda directo desde MySQL. |

---

## Estructura del proyecto

```text
src/
├── componentes/
│   ├── atomos/         # Elementos base reutilizables (botones, badges, inputs)
│   ├── moleculas/      # Tarjetas de manga, filtros, modales
│   └── organismos/     # Cabecera, PiePagina, AsistentePko
├── context/            # Estado global de autenticación (JWT) y carrito
├── paginas/            # Vistas principales (Catalogo, Noticias, Comunidad, Admin, Cuenta, etc.)
├── services/           # Clientes HTTP hacia el API Gateway (http://localhost:8090)
└── types/              # Interfaces y tipos TypeScript
