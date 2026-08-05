# AML Compliance Validation Framework

Framework de automatización basado en TypeScript diseñado para el monitoreo de transacciones de Prevención de Lavado de Dinero (AML), control de calidad de integridad de datos y validación de macrocontroles.

## 🎯 Resumen Ejecutivo
Este repositorio muestra una solución técnica especializada desarrollada para conectar la gestión de prevención de riesgos en materia financiera con la automatización de software. Realiza comprobaciones automatizadas, validación de datos y detección de errores en conjuntos de datos clave de cumplimiento normativo bancario, garantizando la resiliencia operativa y la adherencia a los estándares regulatorios.

## 📂 Estructura del Repositorio

* **`Dashboards/`**: Resúmenes visuales y estados operativos que rastrean los resultados de validación (*Happy and Error Path*).
* **`Data/`**: Conjuntos de datos de prueba y sanitizados (Clientes, EDD, Revisiones Periódicas, Transacciones) utilizados para los flujos de prueba (los datos utilizados en este proyecto son totalmente ficticios).
* **`Evidencias controles individuales/`**: Registros detallados y pistas de auditoría generadas durante la ejecución de los controles individuales.
* **`Macrocontroles/`**: Módulos principales en TypeScript que contienen la lógica automatizada, los scripts de prueba y las reglas de validación, divididos en 4 componentes clave:
  * **DIQC**: Revisión de la calidad de datos e integridad de la información recibida.
  * **Inbound**: Validación del proceso de ingreso del cliente.
  * **Transacciones**: Monitoreo en tiempo real de transacciones alineadas al alertamiento, asignación de escenarios y escalamiento de casos.
  * **Periodic Review**: Revisión precisa conforme a los tiempos establecidos por la regulación (Ley de Instituciones de Crédito, Art. 115).
* **`Reportes macrocontroles/`**: Reportes de salida estructurados que detallan el rendimiento de los controles, las métricas y los estados de cumplimiento.

## 🛠️ Stack Tecnológico y Capacidades
* **Lenguaje y Automatización**: TypeScript, Frameworks de Validación de Calidad de Datos.
* **Experiencia en el Dominio**: Monitoreo de Transacciones AML, Pruebas de Control, Transformación de Riesgos, Riesgo Operacional y Mejora de Procesos.
