// Parser personalizado
// Esta clase convierte una expresión en un "árbol" entendible,
class ExpressionEvaluator {
  // El constructor reibe la fórmula escrita
  constructor(formula) {
    this.formula = formula.trim(); // Elimina espacios en blanco
    this.tokens = this.tokenize(); // Divide la formula en tokens
    this.index = 0;
    this.ast = this.formula ? this.parse() : null; // Convierte en un parse (arbol)
  }

  // Tokenizar la expresion (dividir en pedazos la expresiñon)
  tokenize() {
    // Dice que busque - [ABC()\-!] individualmente y - && y || = Busca estos operadores juntos
    const regex = /[ABC()\-!]|&&|\|\|/g;
    return this.formula.match(regex) || []; // Devuelve el array de los tokens
  }
  
  // Parsear (convertir en arbol)
  // Siguiendo las reglas de precedencia, primero partenses, luego negacion, diferencia, interseccion y por ultimo la union
  parse() {
    this.index = 0; // Empezar desde el inicio
    return this.parseOr();
  }
  // La uniñon (Or) tiene el orden más bajo de prioridad.
  parseOr() {
    let left = this.parseAnd(); // Evalua primero el and, la mas alta prioridad
    // Mientras vea el ||, seguirá combinando
    while (this.index < this.tokens.length && this.tokens[this.index] === '||') {
      this.index++; // Avanza al siguiente token
      const right = this.parseAnd(); // Lee el siguiente
      left = { type: 'or', left, right }; // Nodo OR
    }
    return left;
  }

  // Intersección
  parseAnd() {
    let left = this.parseDifference();
    while (this.index < this.tokens.length && this.tokens[this.index] === '&&') {
      this.index++;
      const right = this.parseDifference();
      left = { type: 'and', left, right };
    }
    return left;
  }

  // Diferencia
  parseDifference() {
    let left = this.parseNot();
    while (this.index < this.tokens.length && this.tokens[this.index] === '-') {
      this.index++;
      const right = this.parseNot();
      // A - B es equivalente a A && !B
      left = { type: 'and', left, right: { type: 'not', arg: right } };
    }
    return left;
  }

  // Negacion
  parseNot() {
    // Si el siguiente token es "!" aplica la negacion
    if (this.index < this.tokens.length && this.tokens[this.index] === '!') {
      this.index++;
      // Aplica negacion
      return { type: 'not', arg: this.parseNot() };
    }
    //Si no hay negacion pasa al siguiente
    return this.parsePrimary();
  }

  // Elementos basicos y parentesis
  parsePrimary() {
    if (this.index >= this.tokens.length) return { type: 'const', value: false };

    const token = this.tokens[this.index];

    // Manejar paréntesis, si encuentra uno, todo lo dentro tiene prioridad
    if (token === '(') {
      this.index++;
      const expr = this.parseOr(); // Comienza nuevamente desde OR
      if (this.index < this.tokens.length && this.tokens[this.index] === ')') {
        this.index++;
      }
      return expr;
    }

    // Si es una viarable crea el nodo representante
    if (token === 'A' || token === 'B' || token === 'C') {
      this.index++;
      return { type: 'var', name: token };
    }

    // Ignora lo desconocido
    this.index++;
    return { type: 'const', value: false };
  }

  // Evalua el resultado
  evaluate(A, B, C) {
    if (!this.ast) return false; // Si no hay arbol devuelve falso
    return this.evaluateNode(this.ast, A, B, C);
  }
  
  // Función recursiva para recorrer el arbol
  evaluateNode(node, A, B, C) {
    if (!node) return false;

    switch (node.type) {
      // Si es una vairable
      case 'var':
        return node.name === 'A' ? A : node.name === 'B' ? B : C;
      
      // Si es una negacion
      case 'not':
        return !this.evaluateNode(node.arg, A, B, C);
      
      // Si es una interseccion
      case 'and':
        return this.evaluateNode(node.left, A, B, C) && this.evaluateNode(node.right, A, B, C);
      
      // Si es una unión
      case 'or':
        return this.evaluateNode(node.left, A, B, C) || this.evaluateNode(node.right, A, B, C);
      
      // Si es una constante
      case 'const':
        return node.value;
      
      default:
        return false;
    }
  }
}

// CÓDIGO PRINCIPAL

// Obtener elementos del HTML
const canvas = document.getElementById('vennCanvas');
const ctx = canvas.getContext('2d'); //Para dibujar
const formulaText = document.getElementById('formulaText'); //Donde mostrar la formula
const clearBtn = document.getElementById('clearBtn'); // Boton para limpiar

// Definir los 3 circulos
const circuloA = { x: 200, y: 180, r: 100, nombre: 'A' };
const circuloB = { x: 300, y: 180, r: 100, nombre: 'B' };
const circuloC = { x: 250, y: 270, r: 100, nombre: 'C' };

// Variables globales
let formulaActual = ""; // Formula que el usuario está escribiendo
let evaluador = null; // El parser que usa la formula

// Calcular la distancia de dos puntos con pitagoras. Para saber si un pixel esta dentro de un circulo
function distancia(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

// FUncion para dibujar los circulos y letras
function dibujarBorderYLetras() {
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#a0a0a5';
  ctx.fillStyle = '#f5f5f7';
  ctx.font = 'bold 18px sans-serif';

  // Dibujar circulo A
  ctx.beginPath();
  ctx.arc(circuloA.x, circuloA.y, circuloA.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillText(circuloA.nombre, circuloA.x - 60, circuloA.y - 50);

  // DIbujar circulo B
  ctx.beginPath();
  ctx.arc(circuloB.x, circuloB.y, circuloB.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillText(circuloB.nombre, circuloB.x + 50, circuloB.y - 50);

  // Dibujar circulo C
  ctx.beginPath();
  ctx.arc(circuloC.x, circuloC.y, circuloC.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillText(circuloC.nombre, circuloC.x - 5, circuloC.y + 80);
}

// Funcion para dibujar el Diagrama
function renderizar() {
  // Limpiar todo lo anterior
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Si hay una formula valida lo dibuja por pixeles
  if (formulaActual.trim() !== "" && evaluador) {
    // OBjeto con datos de pixeles
    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const data = imageData.data;

    // Recorrer todos los pixeles del Canvas
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        // Preguntar si el pixel está dentro de cada circulo
        const inA = distancia(x, y, circuloA.x, circuloA.y) < circuloA.r;
        const inB = distancia(x, y, circuloB.x, circuloB.y) < circuloB.r;
        const inC = distancia(x, y, circuloC.x, circuloC.y) < circuloC.r;
        
        // Verificar si cumple la formula
        if (evaluador.evaluate(inA, inB, inC)) {
          // Si cumple, obtiene la posicion
          const index = (y * canvas.width + x) * 4;
          // Colorear
          data[index] = 77;
          data[index + 1] = 173;
          data[index + 2] = 255;
          data[index + 3] = 90;
        }
      }
    }

    // Poner toda la imagen pintada en el canvas
   ctx.putImageData(imageData, 0, 0);
  }

  // Dibujar los bordes y letras
  dibujarBorderYLetras();
}

// Mapeo de símbolos para mostrar en pantalla
const simbolosDisplay = {
  '&&': '∩',
  '||': '∪',
  '-': '-',
  '!': '~',
  '(': '(',
  ')': ')'
};

// Manejar clics en botones de conjuntos, operadores y paréntesis
document.querySelectorAll('.btn-set, .btn-op, .btn-paren').forEach(boton => {
  boton.addEventListener('click', () => {
    // Obtener el valor del boton
    const valor = boton.getAttribute('data-val');
    // OBtener el simbolo a mostrar
    const simbolo = simbolosDisplay[valor] || valor;

    // Limpiar el mensaje inicial
    if (formulaActual === "") {
      formulaText.innerText = "";
    }

    // Agregar el valor a la fórmula actual
    formulaActual += valor;
    // MOstrar en pantalla
    formulaText.innerText += " " + simbolo + " ";

    // Crear nuevo evaluador con la fórmula actualizada
    try {
      evaluador = new ExpressionEvaluator(formulaActual);
      renderizar();
    } catch (error) {
      // Si hay error de sintaxis, solo ignorar
      console.warn("Error de sintaxis en la expresión", error);
    }
  });
});

// Botón de limpiar
clearBtn.addEventListener('click', () => {
  formulaActual = "";
  evaluador = null;
  formulaText.innerText = "Vacío (Selecciona una opción)";
  renderizar();
});

// Render inicial
renderizar();

