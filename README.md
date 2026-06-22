# 📊 Generador de Diagramas de Venn con Parser Lógico

Un generador interactivo de Diagramas de Venn para 2 y 3 conjuntos que evalúa expresiones lógicas en tiempo real y sombrea las regiones correspondientes utilizando el elemento `<canvas>` de HTML5.

## Prúebalo aquí:
https://martinez-tiago.github.io/venn-diagram-generator/

## 💡 La Historia del Proyecto (El Desafío)

Este proyecto nació a raíz de un debate académico con una profesora sobre la resolución de un ejercicio de teoría de conjuntos. Para demostrar la validez de la solución de forma inapelable, decidí programar una herramienta visual que calculara los diagramas mediante pura lógica binaria.

### 🛠️ Evolución del Desarrollo y Optimización
* **Versión 1.0 (Fuerza Bruta):** La primera aproximación evaluaba las condiciones píxel por píxel usando la función nativa `eval()` de JavaScript dentro de un bucle anidado de 200,000 iteraciones ($500 \times 400$ px). Esto generaba problemas severos de rendimiento y bloqueos en el navegador.
* **Versión 2.0 (La Solución):** Eliminé por completo `eval()`. Diseñé e implementé un **parser sintáctico propio** que analiza la expresión lógica, maneja paréntesis como funciones unitarias y gestiona la prioridad de los operadores. El renderizado ahora es instantáneo.

---

## ✨ Características Clave

* **Soporte para 2 y 3 Conjuntos:** Círculos calculados geométricamente para intersectarse perfectamente en el centro del lienzo.
* **Parser de Expresiones Propio:** Manejo de precedencia de operadores lógicos ($\cap$ como `&&`, $\cup$ como `||`, $\sim$ como `!` y $-$ como diferencia de conjuntos).
* **Renderizado Eficiente:** Dibujo dinámico basado en evaluación de estados booleanos por coordenadas.

---

## 🧰 Tecnologías Utilizadas

* **Entorno de desarrollo:** Neovim (`nvim`) corriendo en Fedora Linux con terminal `foot` y shell `fish`.
* **Lenguajes:** Vanilla JavaScript (ES6+), HTML5 (Canvas API), CSS3 Custom Properties.
* **Hosting:** GitHub Pages.

---
