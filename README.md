# 🎧 GDL Producciones - DJ Control Panel & E-Commerce

Plataforma web full-stack moderna para la gestión de servicios de DJ profesional, alquiler de equipo de audio/iluminación, moderación de reseñas de clientes y administración de eventos.

Este proyecto está construido con una arquitectura desacoplada (Frontend / Backend) y se ejecuta completamente dentro de contenedores Docker para garantizar la portabilidad y paridad entre entornos de desarrollo y producción.

---

## 🚀 Tecnologías Principales (Tech Stack)

### Frontend
- **Framework:** Next.js 15 (App Router)
- **Librería UI:** React 19
- **Estilos:** Tailwind CSS
- **Íconos:** Lucide React

### Backend
- **Entorno:** Node.js (v20+)
- **Framework:** Express.js
- **Base de Datos:** MongoDB (Mongoose ODM)
- **Gestión de Archivos:** Multer (Imágenes de catálogo local)

### Infraestructura & DevOps
- **Contenedorización:** Docker & Docker Compose
- **Control de Versiones:** Git & GitHub

---

## 🔒 Implementaciones de Seguridad (Security Highlights)

La aplicación fue diseñada bajo principios de seguridad por defecto para mitigar ataques comunes contemplados en el **OWASP Top 10**:

1. **Protección de Cabeceras HTTP (Helmet):** Oculta metadatos del servidor (como `X-Powered-By`) y establece políticas estrictas (HSTS, X-Frame-Options) para prevenir ataques de clickjacking y sniffing de MIME-types.
2. **Control de Tráfico (Rate Limiting):** Prevención activa contra ataques de fuerza bruta en endpoints críticos (como el inicio de sesión) y mitigación de denegación de servicio (DDoS) limitando las peticiones repetitivas por IP mediante `express-rate-limit`.
3. **Control de Origen (CORS Estricto):** El backend restringe el Cross-Origin Resource Sharing únicamente al dominio autorizado del frontend (`http://localhost:3000`), protegiendo la API de consumos no deseados o CSRF básico.
4. **Prevención de Payload DoS:** Límite estricto de `10kb` en el analizador de JSON de Express para evitar caídas catastróficas del servidor causadas por envíos de datos masivos.
5. **Autenticación Segura (JWT & Cookies HttpOnly):** Gestión de sesiones sin exponer tokens en el LocalStorage, mitigando de forma contundente vectores de ataque XSS (Cross-Site Scripting).
6. **Dependencias Auditadas:** El ecosistema frontend fue actualizado quirúrgicamente eliminando vulnerabilidades críticas previas mediante la resolución estricta del árbol de dependencias (`npm audit`).

---

## ⚙️ Estructura del Proyecto

```text
gdl_producciones/
├── frontend/              # Aplicación Next.js (Puerto 3000)
│   ├── app/               # App Router (Páginas de la UI e interfaces de administración)
│   ├── components/        # Componentes reutilizables (Catálogo dinámico con soporte de imágenes)
│   └── public/            # Assets estáticos y logos del sistema
├── backend/               # API RESTful en Express (Puerto 5000)
│   ├── config/            # Conexión a MongoDB y configuraciones del núcleo
│   ├── routes/            # Endpoints (Admin, Autenticación, Catálogo)
│   ├── models/            # Esquemas de Mongoose
│   └── uploads/           # Almacenamiento local seguro de imágenes del catálogo
├── docker-compose.yml     # Orquestación de contenedores multinivel
└── README.md              # Documentación técnica principal del sistema
```

---

## 🛠️ Instalación y Configuración Local

### Requisitos Previos

- Tener instalado [Docker Desktop](https://www.docker.com/products/docker-desktop/).
- Git para el control de versiones.

### Pasos de Ejecución

**1. Clonar el repositorio:**
```bash
git clone https://github.com/tu-usuario/gdl-producciones.git
cd gdl-producciones
```

**2. Configurar Variables de Entorno:**

Crea un archivo `.env` dentro de la carpeta `backend/` con la siguiente estructura:

```env
PORT=5000
MONGO_URI=mongodb://admin_gdl:TU_PASSWORD_SEGURO@gdl_mongo:27017/gdl_producciones?authSource=admin
JWT_SECRET=tu_firma_secreta_super_segura_aqui
NODE_ENV=development
```

**3. Levantar la Infraestructura con Docker:**

Desde la raíz del proyecto (donde reside el archivo `docker-compose.yml`), ejecuta:

```bash
docker compose up --build
```

> **Nota:** Si se realizan actualizaciones en las dependencias locales, forzar la reconstrucción de volúmenes huérfanos con:
> ```bash
> docker compose up --build -V
> ```

**4. Acceso a los Servicios:**

| Servicio | URL |
|---|---|
| Frontend (Sitio Web y Panel Admin) | http://localhost:3000 |
| Backend (API Base) | http://localhost:5000 |
| Base de Datos (Mongo) | `mongodb://admin_gdl:TU_PASSWORD_SEGURO@localhost:27017/` |

---

## 👨‍💻 Comandos Clave de Gestión de Base de Datos (Admin Escalation)

Si tras una limpieza profunda de volúmenes (`docker compose down -v`) la base de datos se restablece, sigue estos pasos para volver a elevar un usuario regular a administrador:

**1. Acceder al contenedor de MongoDB:**
```bash
docker exec -it gdl_mongo mongosh -u admin_gdl -p TU_PASSWORD_SEGURO --authenticationDatabase admin
```

**2. Seleccionar la base de datos e iniciar la actualización:**
```javascript
use gdl_producciones

// Actualización utilizando la columna semántica correcta de correo
db.usuarios.updateOne(
  { correo: "tu_correo@gmail.com" },
  { $set: { rol: "admin" } }
)
```

---

## 🔍 Solución de Problemas Frecuentes (Troubleshooting)

### 1. Las imágenes no se muestran en el navegador (Brave / Chrome Shields)

Navegadores orientados a la privacidad como Brave pueden bloquear recursos compartidos entre puertos locales (`localhost:3000` consumiendo de `localhost:5000`) interpretándolos como trackers. Desactiva temporalmente los **Brave Shields** o escudos de rastreo locales para permitir la descarga cruzada legítima del contenido estático.

### 2. Error: "Couldn't find a pages directory"

Este error ocurre cuando Docker usa una caché antigua de Next.js v9. Asegúrate de ejecutar `docker compose down -v` para limpiar los volúmenes anónimos y reconstruir con el `package.json` actualizado a Next.js 15.
