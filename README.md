# OpenDayCare

Aplicación de guardería para personal y familias, desarrollada en español con Next.js, Tailwind CSS y Supabase.

## Requisitos previos

- [Node.js](https://nodejs.org/) (versión 20 o superior)
- [npm](https://www.npmjs.com/) (incluido con Node.js)
- [Supabase CLI](https://supabase.com/docs/guides/local-development) (opcional, para desarrollo local y autenticación MCP)

## Levantar el proyecto

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

El archivo `.env.local` contiene las variables necesarias para conectar con Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=<tu-url-de-supabase>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<tu-llave-publicable>
RESEND_API_KEY=<tu-clave-de-resend>
```

Si no existe, crea una copia basada en el ejemplo del equipo.

### 3. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Autenticación con Supabase MCP

Este proyecto utiliza el **Supabase MCP Server** para permitir que las herramientas de IA interactúen con tu proyecto de Supabase (base de datos, migraciones, Edge Functions, logs, etc.).

### Configurar el MCP en OpenCode

Agrega la siguiente configuración a tu archivo de configuración de OpenCode (`~/.config/opencode/opencode.json` para configuración global, o `opencode.json` del proyecto):

```json
{
  "mcp": {
    "servers": {
      "supabase": {
        "type": "remote",
        "url": "https://mcp.supabase.com/mcp"
      }
    }
  }
}
```

También puedes limitar la conexión a un proyecto específico y/o modo solo lectura:

```json
{
  "mcp": {
    "servers": {
      "supabase": {
        "type": "remote",
        "url": "https://mcp.supabase.com/mcp?project_ref=TU_PROJECT_REF&read_only=true"
      }
    }
  }
}
```

### Autenticar el MCP

Después de configurar el servidor MCP, ejecuta:

```bash
opencode mcp auth supabase
```

Esto abrirá tu navegador para completar el flujo de autenticación OAuth. Asegúrate de elegir la organización que contiene tu proyecto.

### Autenticar el CLI de Supabase

Para operaciones locales con el CLI de Supabase (migraciones, desarrollo local, etc.), inicia sesión con:

```bash
supabase login
```

Esto también abrirá tu navegador para autenticarte. Una vez autenticado, puedes vincular tu proyecto local con:

```bash
supabase link --project-ref TU_PROJECT_REF
```

## Comandos disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo en puerto 3000 |
| `npm run build` | Compila para producción |
| `npm run start` | Inicia el servidor de producción |
| `npm run lint` | Ejecuta ESLint |
| `npx tsc --noEmit` | Verificación de tipos (no hay script `typecheck`) |

## Arquitectura

- **Framework**: Next.js 16 (App Router)
- **Estilos**: Tailwind CSS v4 (sin `tailwind.config.*`, tokens en `app/globals.css`)
- **Base de datos**: Supabase (PostgreSQL) con Row Level Security (RLS)
- **Autenticación**: Supabase Auth con `@supabase/ssr` para SSR/SSG
- **Desarrollo guiado por specs**: workflow basado en especificaciones en `specs/`

## Estructura del proyecto

```
├── app/                    # Next.js App Router
├── utils/supabase/         # Helpers de cliente Supabase (server, client, middleware)
├── references/pantallas/   # Mockups HTML interactivos (fuente de diseño)
├── references/screenshots/ # Capturas de pantalla de los mockups
├── specs/                  # Especificaciones de funcionalidades
├── .agents/skills/         # Skills para el workflow de specs
└── opencode.json           # Configuración de OpenCode (MCP, comandos)
```

## Más información

- [Documentación de Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp)
- [Documentación de Supabase](https://supabase.com/docs)
- [Documentación de Next.js](https://nextjs.org/docs)
