
const canvas = document.getElementById("cenaCanvas");
const ctx = canvas.getContext("2d");

const seletorProgresso = document.getElementById("progresso");
const seletorIntensidade = document.getElementById("intensidade");
const valorProgresso = document.getElementById("valorProgresso");
const valorIntensidade = document.getElementById("valorIntensidade");
const nomeElemento = document.getElementById("nomeElemento");
const descricaoElemento = document.getElementById("descricaoElemento");
const cenaEtiqueta = document.getElementById("cenaEtiqueta");
const cenaFase = document.getElementById("cenaFase");
const listaFases = document.getElementById("listaFases");
const reiniciar = document.getElementById("reiniciar");

let elementoAtual = "planta";
let progresso = 0;
let intensidade = 65;
let corLuz = "#d8ff91";
let ratoX = 0;
let ratoY = 0;
let ratoAtivo = false;
let tempo = 0;

const experiencias = {
    planta: {
        nome: "O nascimento",
        descricao: "Uma semente desperta, cria raízes e cresce até revelar uma flor.",
        fases: ["Semente", "Rebento", "Planta", "Flor"]
    },
    folha: {
        nome: "As folhas",
        descricao: "Um pequeno gomo abre-se, transforma-se numa folha verde e envelhece.",
        fases: ["Gomo", "Folha jovem", "Folha aberta", "Folha seca"]
    },
    borboleta: {
        nome: "A borboleta",
        descricao: "A vida passa por diferentes fases até revelar as asas de uma borboleta.",
        fases: ["Ovo", "Lagarta", "Crisálida", "Borboleta"]
    },
    agua: {
        nome: "O movimento da água",
        descricao: "Uma gota cai, provoca ondas e deixa a superfície regressar à calma.",
        fases: ["Gota", "Impacto", "Ondas", "Calma"]
    },
    lua: {
        nome: "Os ciclos da Lua",
        descricao: "Explora as fases da Lua e observa como a área iluminada se transforma.",
        fases: ["Crescente", "Quarto", "Cheia", "Minguante"]
    }
};

function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
}

function suavizar(a, b, valor) {
    const t = limitar((valor - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
}

function misturar(a, b, t) {
    return a + (b - a) * t;
}

function ajustarCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!ratoAtivo) {
        ratoX = rect.width / 2;
        ratoY = rect.height / 2;
    }
}

window.addEventListener("resize", ajustarCanvas);
ajustarCanvas();

function atualizarInterface() {
    const dados = experiencias[elementoAtual];

    nomeElemento.textContent = dados.nome;
    descricaoElemento.textContent = dados.descricao;

    const numero = Object.keys(experiencias).indexOf(elementoAtual) + 1;
    cenaEtiqueta.textContent = "EXPERIÊNCIA " + String(numero).padStart(2, "0");

    listaFases.innerHTML = "";

    dados.fases.forEach((fase, i) => {
        const span = document.createElement("span");
        span.className = "fase";
        span.textContent = fase;
        listaFases.appendChild(span);
    });

    atualizarProgresso();
}

function atualizarProgresso() {
    progresso = limitar(progresso, 0, 100);

    seletorProgresso.value = progresso;
    valorProgresso.textContent = Math.round(progresso) + "%";

    const dados = experiencias[elementoAtual];
    const indice = Math.min(3, Math.floor(progresso / 25));

    const fases = listaFases.querySelectorAll(".fase");

    fases.forEach((fase, i) => {
        fase.classList.toggle("ativa", i === indice);
    });

    const nomeFase = dados.fases[indice];
    cenaFase.textContent =
        "FASE " + String(indice + 1).padStart(2, "0") +
        " — " + nomeFase.toLocaleUpperCase("pt-PT");
}

function mudarElemento(nome) {
    elementoAtual = nome;
    progresso = 0;
    ratoAtivo = false;

    document.querySelectorAll(".experiencia").forEach(botao => {
        botao.classList.toggle(
            "ativa",
            botao.dataset.elemento === nome
        );
    });

    atualizarInterface();
}

document.querySelectorAll(".experiencia").forEach(botao => {
    botao.addEventListener("click", () => {
        mudarElemento(botao.dataset.elemento);
    });
});

seletorProgresso.addEventListener("input", () => {
    progresso = Number(seletorProgresso.value);
    atualizarProgresso();
});

seletorIntensidade.addEventListener("input", () => {
    intensidade = Number(seletorIntensidade.value);
    valorIntensidade.textContent = intensidade + "%";
});

document.querySelectorAll(".cor").forEach(botao => {
    botao.addEventListener("click", () => {
        corLuz = botao.dataset.cor;

        document.querySelectorAll(".cor").forEach(cor => {
            cor.classList.toggle("ativa", cor === botao);
        });
    });
});

reiniciar.addEventListener("click", () => {
    progresso = 0;
    ratoAtivo = false;
    atualizarProgresso();
});

canvas.addEventListener("pointermove", evento => {
    const rect = canvas.getBoundingClientRect();

    ratoX = evento.clientX - rect.left;
    ratoY = evento.clientY - rect.top;
    ratoAtivo = true;

    const centroX = rect.width / 2;
    const centroY = rect.height / 2;

    const distancia = Math.hypot(
        ratoX - centroX,
        ratoY - centroY
    );

    if (distancia < Math.min(rect.width, rect.height) * 0.34) {
        const ganho = (intensidade / 100) * 0.12;
        progresso = Math.min(100, progresso + ganho);
        atualizarProgresso();
    }
});

canvas.addEventListener("pointerleave", () => {
    ratoAtivo = false;
});

function brilho(x, y, raio, cor, opacidade) {
    const gradiente = ctx.createRadialGradient(
        x, y, 0,
        x, y, raio
    );

    gradiente.addColorStop(0, corComAlpha(cor, opacidade));
    gradiente.addColorStop(0.4, corComAlpha(cor, opacidade * 0.35));
    gradiente.addColorStop(1, corComAlpha(cor, 0));

    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(x, y, raio, 0, Math.PI * 2);
    ctx.fill();
}

function corComAlpha(cor, alpha) {
    if (cor.startsWith("#")) {
        let hex = cor.slice(1);

        if (hex.length === 3) {
            hex = hex.split("").map(letra => letra + letra).join("");
        }

        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);

        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    return cor;
}

function desenharFundo(w, h) {
    ctx.fillStyle = "#090d09";
    ctx.fillRect(0, 0, w, h);

    const fundo = ctx.createRadialGradient(
        w * 0.5, h * 0.48, 0,
        w * 0.5, h * 0.48, Math.max(w, h) * 0.7
    );

    fundo.addColorStop(0, "#1b291b");
    fundo.addColorStop(0.5, "#101710");
    fundo.addColorStop(1, "#080a08");

    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 45; i++) {
        const x = ((i * 137.5) % w);
        const y = ((i * 83.7) % h);
        const tamanho = i % 4 === 0 ? 1.5 : 0.7;
        const alpha = 0.12 + 0.12 * Math.sin(tempo * 0.7 + i);

        ctx.fillStyle = `rgba(215,255,180,${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, tamanho, 0, Math.PI * 2);
        ctx.fill();
    }
}

function desenharChao() {
    const gradiente = ctx.createLinearGradient(0, 0.6, 0, 1.3);
    gradiente.addColorStop(0, "#243623");
    gradiente.addColorStop(1, "#0a100a");

    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.ellipse(0, 0.83, 1.2, 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#607e4d";
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 0.008;

    for (let i = 0; i < 13; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.95 + i * 0.15, 0.83);
        ctx.lineTo(-1.05 + i * 0.17, 0.91);
        ctx.stroke();
    }

    ctx.globalAlpha = 1;
}

function desenharPlanta(p) {
    desenharChao();

    const semente = 1 - suavizar(0.03, 0.28, p);

    if (semente > 0.01) {
        ctx.save();
        ctx.scale(1 + p * 0.15, 1);
        ctx.fillStyle = "#a77c45";
        ctx.beginPath();
        ctx.ellipse(0, 0.69, 0.12 * semente, 0.075 * semente, -0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#e0b87c";
        ctx.lineWidth = 0.012;
        ctx.beginPath();
        ctx.ellipse(-0.02, 0.68, 0.075 * semente, 0.04 * semente, -0.2, Math.PI, Math.PI * 1.8);
        ctx.stroke();
        ctx.restore();
    }

    const crescimento = suavizar(0.08, 0.65, p);
    const altura = crescimento * 0.92;

    if (crescimento > 0) {
        ctx.strokeStyle = "#70a84c";
        ctx.lineWidth = 0.035;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0.67);
        ctx.quadraticCurveTo(-0.05, 0.25, 0.02, 0.67 - altura);
        ctx.stroke();

        const folhaEsq = suavizar(0.18, 0.48, p);
        const folhaDir = suavizar(0.34, 0.62, p);

        desenharFolhaPlanta(-0.01, 0.42, -1, folhaEsq, "#4c9b50");
        desenharFolhaPlanta(0.01, 0.25, 1, folhaDir, "#8bcf5b");

        if (p > 0.55) {
            const ramo = suavizar(0.55, 0.75, p);
            desenharFolhaPlanta(0, 0.08, -1, ramo, "#78bb52");
        }
    }

    const flor = suavizar(0.66, 0.96, p);

    if (flor > 0) {
        const y = 0.67 - altura;
        const quantidade = 6;

        for (let i = 0; i < quantidade; i++) {
            const angulo = i * Math.PI * 2 / quantidade;
            ctx.save();
            ctx.translate(0.02, y);
            ctx.rotate(angulo);
            ctx.scale(flor, flor);

            ctx.fillStyle = "#e7a8d4";
            ctx.beginPath();
            ctx.ellipse(0, -0.13, 0.075, 0.15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.fillStyle = "#f7d86b";
        ctx.beginPath();
        ctx.arc(0.02, y, 0.075 * flor, 0, Math.PI * 2);
        ctx.fill();
    }

    if (p > 0.35) {
        for (let i = 0; i < 8; i++) {
            const a = tempo * 0.4 + i * 2.4;
            const x = Math.cos(a) * (0.35 + (i % 3) * 0.13);
            const y = 0.2 + Math.sin(a * 1.3) * 0.35;

            ctx.fillStyle = `rgba(216,255,145,${0.25 + 0.35 * Math.sin(a) ** 2})`;
            ctx.beginPath();
            ctx.arc(x, y, 0.012, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function desenharFolhaPlanta(x, y, lado, tamanho, cor) {
    if (tamanho <= 0.01) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lado * -0.3);
    ctx.scale(tamanho * lado, tamanho);

    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0.55, -0.12, 0.5, -0.38);
    ctx.quadraticCurveTo(0.1, -0.5, 0, 0);
    ctx.fill();

    ctx.strokeStyle = "#b6e68a";
    ctx.lineWidth = 0.012;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0.4, -0.36);
    ctx.stroke();

    ctx.restore();
}

function desenharFolha(p) {
    const abertura = suavizar(0.05, 0.65, p);
    const secura = suavizar(0.68, 1, p);

    ctx.save();
    ctx.rotate(-0.15 + secura * 0.25);
    ctx.scale(0.7 + abertura * 0.55, 0.45 + abertura * 0.65);

    ctx.fillStyle = secura > 0.01 ? misturarCores("#5a9c4b", "#a77a3e", secura) : "#5a9c4b";

    ctx.beginPath();
    ctx.moveTo(0, 0.6);
    ctx.bezierCurveTo(-0.85, 0.25, -0.9, -0.45, 0, -0.75);
    ctx.bezierCurveTo(0.85, -0.45, 0.75, 0.3, 0, 0.6);
    ctx.fill();

    ctx.strokeStyle = secura > 0.5 ? "#d4ad69" : "#b7e38b";
    ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.moveTo(0, 0.6);
    ctx.quadraticCurveTo(-0.05, -0.05, 0, -0.75);
    ctx.stroke();

    for (let i = 0; i < 7; i++) {
        const y = 0.45 - i * 0.15;
        const largura = Math.sin((i + 1) / 8 * Math.PI) * 0.4;

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(-largura, y - 0.16);
        ctx.moveTo(0, y);
        ctx.lineTo(largura, y - 0.16);
        ctx.stroke();
    }

    if (p < 0.16) {
        ctx.strokeStyle = "#91c96b";
        ctx.lineWidth = 0.04;
        ctx.beginPath();
        ctx.moveTo(0, 0.6);
        ctx.quadraticCurveTo(-0.12, 0.2, 0, -0.12);
        ctx.stroke();
    }

    ctx.restore();

    if (secura > 0.5) {
        ctx.fillStyle = "#c9a86d";
        for (let i = 0; i < 15; i++) {
            const x = Math.sin(i * 17) * 0.5;
            const y = Math.cos(i * 11) * 0.45;
            ctx.beginPath();
            ctx.arc(x, y, 0.012, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function misturarCores(corA, corB, t) {
    const a = corA.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16));
    const b = corB.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16));

    const resultado = a.map((v, i) =>
        Math.round(misturar(v, b[i], t)).toString(16).padStart(2, "0")
    );

    return "#" + resultado.join("");
}


function desenharBorboleta(p) {
    p = Math.max(0, Math.min(1, p));

    function suave(a, b, x) {
        const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
        return t * t * (3 - 2 * t);
    }

    function misturar(a, b, t) {
        return a + (b - a) * t;
    }

    const verde = "#91c878";
    const verdeEscuro = "#477c49";
    const asa = "#e9a7ed";
    const asaEscura = "#a967c8";

    // Transparência das fases
    const ovoAlpha = 1 - suave(0.12, 0.38, p);

    const lagartaAlpha =
        suave(0.12, 0.30, p) *
        (1 - suave(0.43, 0.62, p));

    const crisAlpha =
        suave(0.38, 0.55, p) *
        (1 - suave(0.75, 0.90, p));

    const borboletaAlpha = suave(0.72, 1.00, p);

    // OVO
    if (ovoAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = ovoAlpha;
        ctx.translate(-0.25, 0.27);
        ctx.rotate(-0.25);

        ctx.fillStyle = "#e8e6c2";
        ctx.beginPath();
        ctx.ellipse(0, 0, 0.055, 0.085, 0, 0, Math.PI * 2);
        ctx.fill();

        const abertura = suave(0.10, 0.28, p);

        ctx.strokeStyle = "#8b9970";
        ctx.lineWidth = 0.012;
        ctx.beginPath();
        ctx.moveTo(-0.035, -0.025);
        ctx.quadraticCurveTo(0, -0.045 - abertura * 0.04, 0.035, -0.02);
        ctx.stroke();

        ctx.restore();
    }

    // LAGARTA
    if (lagartaAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = lagartaAlpha;

        const crescimento = suave(0.20, 0.40, p);
        const segmentos = 7;

        for (let i = 0; i < segmentos; i++) {
            const t = i / (segmentos - 1);
            const x = misturar(-0.27, 0.48, t) * crescimento;
            const y = 0.24 - Math.sin(t * Math.PI) * 0.12;
            const tamanho = 0.045 + crescimento * 0.015;

            ctx.beginPath();
            ctx.arc(x, y, tamanho, 0, Math.PI * 2);
            ctx.fillStyle = i % 2 === 0 ? verde : "#b3d88a";
            ctx.fill();

            ctx.strokeStyle = verdeEscuro;
            ctx.lineWidth = 0.009;
            ctx.stroke();

            ctx.strokeStyle = "#789d62";
            ctx.lineWidth = 0.009;
            ctx.beginPath();
            ctx.moveTo(x, y + tamanho * 0.6);
            ctx.lineTo(x - 0.015, y + tamanho * 1.5);
            ctx.stroke();
        }

        ctx.fillStyle = "#a5ce7d";
        ctx.beginPath();
        ctx.arc(0.48 * crescimento, 0.24, 0.055, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#172b1c";
        ctx.beginPath();
        ctx.arc(0.5 * crescimento, 0.22, 0.009, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // CRISÁLIDA
    if (crisAlpha > 0) {
        ctx.save();
        ctx.globalAlpha = crisAlpha;
        ctx.translate(0.15, 0.02);
        ctx.rotate(-0.15);

        ctx.fillStyle = "#9cb879";
        ctx.beginPath();
        ctx.moveTo(0, -0.22);
        ctx.bezierCurveTo(0.12, -0.12, 0.10, 0.15, 0, 0.22);
        ctx.bezierCurveTo(-0.10, 0.15, -0.12, -0.12, 0, -0.22);
        ctx.fill();

        ctx.strokeStyle = "#557b50";
        ctx.lineWidth = 0.012;

        for (let i = 0; i < 5; i++) {
            const y = -0.12 + i * 0.055;

            ctx.beginPath();
            ctx.moveTo(-0.055, y);
            ctx.quadraticCurveTo(0, y + 0.025, 0.055, y);
            ctx.stroke();
        }

        const abertura = suave(0.68, 0.83, p);

        ctx.strokeStyle = "#e4eab5";
        ctx.lineWidth = 0.018;

        ctx.beginPath();
        ctx.moveTo(-0.09, -0.12);
        ctx.lineTo(-0.12 - abertura * 0.06, -0.18);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0.09, -0.12);
        ctx.lineTo(0.12 + abertura * 0.06, -0.18);
        ctx.stroke();

        ctx.restore();
    }

    // BORBOLETA
    if (borboletaAlpha > 0) {
        ctx.save();
        ctx.translate(0.15, -0.02);
        ctx.globalAlpha = borboletaAlpha;

        const abertura = suave(0.76, 0.98, p);
        const bater = Math.sin(tempo * 3.5) * 0.12;
        const escalaAsa = abertura * (0.85 + bater);

        for (const lado of [-1, 1]) {
            ctx.save();
            ctx.scale(lado, 1);
            ctx.rotate(-0.12 + (1 - abertura) * 0.8);

            ctx.fillStyle = asa;
            ctx.strokeStyle = asaEscura;
            ctx.lineWidth = 0.018;

            // Asa superior
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(
                0.08, -0.25 * escalaAsa,
                0.35, -0.38 * escalaAsa,
                0.38, -0.10 * escalaAsa
            );
            ctx.bezierCurveTo(
                0.40, 0.06 * escalaAsa,
                0.16, 0.10 * escalaAsa,
                0, 0
            );
            ctx.fill();
            ctx.stroke();

            // Asa inferior
            ctx.fillStyle = "#f4c5a5";
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(
                0.18, 0.02 * escalaAsa,
                0.29, 0.30 * escalaAsa,
                0.12, 0.29 * escalaAsa
            );
            ctx.bezierCurveTo(
                0.03, 0.26 * escalaAsa,
                0, 0.12,
                0, 0
            );
            ctx.fill();
            ctx.stroke();

            // Padrão das asas
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0.24, -0.12 * escalaAsa, 0.035, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }

        // Corpo
        ctx.fillStyle = "#302b39";
        ctx.beginPath();
        ctx.ellipse(0, 0.04, 0.035, 0.16, 0, 0, Math.PI * 2);
        ctx.fill();

        // Antenas
        ctx.strokeStyle = "#302b39";
        ctx.lineWidth = 0.012;

        ctx.beginPath();
        ctx.moveTo(-0.01, -0.08);
        ctx.quadraticCurveTo(-0.09, -0.19, -0.11, -0.16);
        ctx.moveTo(0.01, -0.08);
        ctx.quadraticCurveTo(0.09, -0.19, 0.11, -0.16);
        ctx.stroke();

        ctx.restore();
    }
}



function desenharAgua(p) {
    p = Math.max(0, Math.min(1, p));

    const w = 1.7;
    const nivel = 0.15;
    const xGota = 0.15;

    // TEMPOS DAS FASES
    const inicioImpacto = 0.43;
    const inicioOndas = 0.50;
    const inicioCalma = 0.82;

    // FUNDO
    const fundo = ctx.createLinearGradient(0, -1.2, 0, 0.8);
    fundo.addColorStop(0, "#06131c");
    fundo.addColorStop(0.7, "#020a10");
    fundo.addColorStop(1, "#000407");

    ctx.fillStyle = fundo;
    ctx.fillRect(-w, -1.5, w * 2, 3);

    // PROFUNDIDADE DO MAR
    const agua = ctx.createLinearGradient(0, nivel, 0, 1.1);
    agua.addColorStop(0, "#245466");
    agua.addColorStop(0.12, "#123644");
    agua.addColorStop(0.4, "#09212d");
    agua.addColorStop(1, "#010609");

    ctx.fillStyle = agua;
    ctx.fillRect(-w, nivel, w * 2, 1.2);

    // SUPERFÍCIE COM MOVIMENTO
    const movimento = p < inicioCalma ? 1 : Math.max(0.08, 1 - (p - inicioCalma) / 0.18);

    ctx.beginPath();
    ctx.moveTo(-w, nivel);

    for (let x = -w; x <= w; x += 0.025) {
        const onda =
            Math.sin(x * 5 + tempo * 1.2) * 0.009 * movimento +
            Math.sin(x * 11 - tempo * 0.8) * 0.004 * movimento;

        ctx.lineTo(x, nivel + onda);
    }

    ctx.lineTo(w, 1.3);
    ctx.lineTo(-w, 1.3);
    ctx.closePath();

    const superficie = ctx.createLinearGradient(0, nivel, 0, nivel + 0.2);
    superficie.addColorStop(0, "rgba(75,170,195,0.20)");
    superficie.addColorStop(1, "rgba(5,30,40,0)");

    ctx.fillStyle = superficie;
    ctx.fill();

    // REFLEXOS DE LUZ
    for (let i = 0; i < 24; i++) {
        const x = Math.sin(i * 8.7 + tempo * 0.25) * 1.45;
        const y = nivel + 0.04 + (i % 8) * 0.055;
        const largura = (0.04 + (i % 4) * 0.025) * movimento;

        ctx.beginPath();
        ctx.ellipse(
            x,
            y,
            largura,
            0.004,
            0,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = `rgba(135,220,245,${0.08 * movimento})`;
        ctx.fill();
    }

    // PEQUENAS PARTÍCULAS SUBMERSAS
    for (let i = 0; i < 22; i++) {
        const x = Math.sin(i * 17.3 + tempo * 0.15) * 1.5;
        const y = nivel + 0.15 + ((i * 0.13) % 0.7);

        ctx.beginPath();
        ctx.arc(x, y, 0.004, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(125,205,230,0.25)";
        ctx.fill();
    }

    
    
    
    // QUEDA DA GOTA — CONTACTO REAL COM A ÁGUA
    if (p < inicioImpacto) {

        const queda = p / inicioImpacto;

        // Movimento de queda
        const suave = queda * queda * (3 - 2 * queda);

        const inicioY = -0.9;

        // Calcula a altura exata da superfície no local da gota
        const superficieY =
            nivel +
            Math.sin(xGota * 5 + tempo * 1.2) * 0.009 +
            Math.sin(xGota * 11 - tempo * 0.8) * 0.004;

        // A base da gota toca na superfície
        const fimY = superficieY - 0.32;

        const y = inicioY + (fimY - inicioY) * suave;

        // Pequena compressão imediatamente antes do impacto
        const aproximacao = Math.max(0, (queda - 0.94) / 0.06);
        const escalaY = 1 - aproximacao * 0.12;

        ctx.save();
        ctx.translate(xGota, y);
        ctx.scale(1, escalaY);

        // Brilho exterior
        ctx.shadowColor = "#55dfff";
        ctx.shadowBlur = 28;

        // Corpo da gota
        ctx.beginPath();
        ctx.moveTo(0, -0.17);
        ctx.bezierCurveTo(0.10, -0.02, 0.16, 0.08, 0.16, 0.16);
        ctx.bezierCurveTo(0.16, 0.27, 0.09, 0.32, 0, 0.32);
        ctx.bezierCurveTo(-0.09, 0.32, -0.16, 0.27, -0.16, 0.16);
        ctx.bezierCurveTo(-0.16, 0.08, -0.10, -0.02, 0, -0.17);
        ctx.closePath();

        const cor = ctx.createLinearGradient(-0.12, -0.12, 0.12, 0.3);
        cor.addColorStop(0, "#ffffff");
        cor.addColorStop(0.3, "#a9efff");
        cor.addColorStop(0.7, "#36bce9");
        cor.addColorStop(1, "#08749e");

        ctx.fillStyle = cor;
        ctx.fill();

        // Reflexo branco
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.ellipse(-0.065, 0.13, 0.035, 0.085, -0.3, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.restore();
    }



    // IMPACTO E SALPICOS
    if (p >= inicioImpacto && p < inicioOndas) {
        const t = (p - inicioImpacto) / (inicioOndas - inicioImpacto);

        ctx.save();
        ctx.translate(xGota, nivel);

        for (let i = 0; i < 12; i++) {
            const angulo = (Math.PI * 2 * i) / 12;
            const distancia = t * 0.22;

            const x = Math.cos(angulo) * distancia;
            const y = Math.sin(angulo) * distancia * 0.5;

            ctx.beginPath();
            ctx.arc(x, y, 0.012 * (1 - t) + 0.003, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(150,230,255,0.9)";
            ctx.fill();
        }

        ctx.restore();
    }

    // ONDAS A EXPANDIR
    if (p >= inicioOndas && p < inicioCalma) {
        const t = (p - inicioOndas) / (inicioCalma - inicioOndas);

        for (let i = 0; i < 5; i++) {
            const progressoOnda = Math.max(0, t - i * 0.12);
            const raio = progressoOnda * 0.65;

            ctx.beginPath();
            ctx.ellipse(
                xGota,
                nivel,
                raio,
                raio * 0.22,
                0,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle = `rgba(115,215,245,${(1 - t) * 0.65})`;
            ctx.lineWidth = 0.009;
            ctx.stroke();
        }
    }

    // MAR CALMO
    if (p >= inicioCalma) {
        const t = (p - inicioCalma) / (1 - inicioCalma);

        for (let i = 0; i < 3; i++) {
            const x = Math.sin(tempo * 0.25 + i * 2) * 0.8;
            const y = nivel + 0.08 + i * 0.07;

            ctx.beginPath();
            ctx.ellipse(x, y, 0.08 + t * 0.03, 0.004, 0, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(125,210,235,0.10)";
            ctx.fill();
        }
    }
}


function desenharLuz(w, h) {
    const x = ratoAtivo ? ratoX : w * 0.5;
    const y = ratoAtivo ? ratoY : h * 0.45;
    const raio = 100 + intensidade * 1.5;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    brilho(x, y, raio, corLuz, intensidade / 180);

    // Reflexo extra quando a experiência da água está selecionada
    if (elementoAtual === "agua") {
        const reflexoY = h * 0.49;
        const gradiente = ctx.createLinearGradient(x, reflexoY - 10, x, reflexoY + 180);

        gradiente.addColorStop(0, corComAlpha(corLuz, intensidade / 180));
        gradiente.addColorStop(1, corComAlpha(corLuz, 0));

        ctx.fillStyle = gradiente;
        ctx.fillRect(x - 45, reflexoY, 90, 180);
    }

    ctx.restore();

    ctx.strokeStyle = corComAlpha(corLuz, 0.5);
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.arc(x, y, 7 + Math.sin(tempo * 3) * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = corLuz;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
}


function desenharLua(p) {
    const r = 0.55;

    ctx.save();
    ctx.shadowColor = "#c2dcff";
    ctx.shadowBlur = 30;

    const lua = ctx.createRadialGradient(-0.15, -0.2, 0.02, 0, 0, r);
    lua.addColorStop(0, "#ffffff");
    lua.addColorStop(0.7, "#d9e5f4");
    lua.addColorStop(1, "#9eacc4");

    ctx.fillStyle = lua;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const fase = p / 100;
    const deslocamento = -Math.cos(fase * Math.PI * 2) * r * 1.8;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(deslocamento, 0, r * 0.98, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#a5badb";
    ctx.lineWidth = 0.01;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 10; i++) {
        const x = Math.sin(i * 12.5) * 0.38;
        const y = Math.cos(i * 7.7) * 0.38;

        if (x * x + y * y < r * r) {
            ctx.fillStyle = "rgba(89,111,145,0.25)";
            ctx.beginPath();
            ctx.arc(x, y, 0.025 + (i % 3) * 0.012, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function desenharLuz(w, h) {
    const x = ratoAtivo ? ratoX : w * 0.5;
    const y = ratoAtivo ? ratoY : h * 0.45;
    const raio = 100 + intensidade * 1.5;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    brilho(x, y, raio, corLuz, intensidade / 180);
    ctx.restore();

    ctx.strokeStyle = corComAlpha(corLuz, 0.5);
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.arc(x, y, 7 + Math.sin(tempo * 3) * 1.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = corLuz;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();
}

function animar() {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (!w || !h) {
        requestAnimationFrame(animar);
        return;
    }

    tempo += 0.016;

    desenharFundo(w, h);

    const centroX = w / 2;
    const centroY = h * 0.49;
    const escala = Math.min(w, h) * 0.34;

    ctx.save();
    ctx.translate(centroX, centroY);
    ctx.scale(escala, escala);

    brilho(0, 0, 1.4, corLuz, intensidade / 500);

    if (elementoAtual === "planta") {
        desenharPlanta(progresso / 100);
    } else if (elementoAtual === "folha") {
        desenharFolha(progresso / 100);
    } else if (elementoAtual === "borboleta") {
        desenharBorboleta(progresso / 100);
    } else if (elementoAtual === "agua") {
        desenharAgua(progresso / 100);
    } else if (elementoAtual === "lua") {
        desenharLua(progresso);
    }

    ctx.restore();

    desenharLuz(w, h);

    requestAnimationFrame(animar);
}

atualizarInterface();
animar();
