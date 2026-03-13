/**
 * NoiTa - Pruebas de carga con k6
 * Ejecutar: k6 run tests/load/k6-load-test.js
 * Requiere: npm install -g k6  o  descargar desde https://k6.io
 */
import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:5000";

export const options = {
  stages: [
    { duration: "30s", target: 10 },
    { duration: "1m", target: 20 },
    { duration: "30s", target: 0 }
  ],
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    http_req_failed: ["rate<0.1"]
  }
};

export default function () {
  const res = http.get(`${BASE_URL}/health`);
  check(res, { "status 200": (r) => r.status === 200 });
  sleep(1);
}
