# Pruebas de carga - NoiTa

## Requisitos

- [k6](https://k6.io/docs/getting-started/installation/) instalado
- API Gateway corriendo en `http://localhost:5000` (o variable `BASE_URL`)

## Ejecución

```bash
# Desde la raíz del proyecto
k6 run tests/load/k6-load-test.js

# Con URL personalizada
BASE_URL=http://localhost:80 k6 run tests/load/k6-load-test.js
```

## Resultados esperados

- p95 de latencia < 2000ms
- Tasa de errores < 10%
