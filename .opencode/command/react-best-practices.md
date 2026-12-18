---
description: Audita y corrige archivos React siguiendo las mejores prácticas vigentes verificadas con Context7.
agent: react-best-practices
---

Audita los archivos React indicados en `$ARGUMENTS` siguiendo el flujo completo del agente: lee los archivos, consulta Context7 para cada regla sospechosa, clasifica hallazgos por severidad (Crítico/Warning/Info), corrige el código y verifica con `npx tsc --noEmit` y `npm run lint`. Si no se indican archivos, pregunta cuáles revisar.
