function getData() {
    return JSON.parse(localStorage.getItem('servicos') || '[]');
}

function saveData(data) {
    localStorage.setItem('servicos', JSON.stringify(data));
}

// ========== ADICIONAR ==========
document.getElementById("btnAdd").addEventListener("click", () => {
    const data = document.getElementById("data").value;
    const hora = document.getElementById("diaTodo").checked ? "Dia todo" : document.getElementById("hora").value.trim();
    const local = document.getElementById("local").value;
    const inquilino = document.getElementById("Inquilino").value;
    const descricao = document.getElementById("descricao").value;
    const obs = document.getElementById("obs").value; // OPCIONAL
    const prioridade = document.getElementById("prioridade").value;

    if (!data || (!document.getElementById("diaTodo").checked && !hora) || !local || !inquilino || !descricao) {
        alert("Preencha todos os campos obrigatórios!");
        return;
    }

    let tasks = getData();

    // BLOQUEAR HORÁRIO DUPLICADO
    if (hora !== "Dia todo") {
        const existe = tasks.some(t => t.data === data && t.hora.trim() === hora);
        if (existe) {
            alert("Já existe um serviço marcado para este horário!");
            return;
        }
    }

    tasks.push({ data, hora, local, inquilino, descricao, obs, prioridade });
    saveData(tasks);

    alert("Serviço adicionado!");

    limparFormulario();
    atualizarListaDoDiaAutomatico(); // MOSTRAR SEM PRECISAR CLICAR EM BUSCAR
});

// ========== BUSCAR / CARREGAR ==========
document.getElementById("btnBuscar").addEventListener("click", loadTasks);

function loadTasks() {
    const dataBusca = document.getElementById("dataBusca").value;
    atualizarLista(dataBusca);
}

function atualizarListaDoDiaAutomatico() {
    const dataSelecionada = document.getElementById("data").value;
    document.getElementById("dataBusca").value = dataSelecionada;
    atualizarLista(dataSelecionada);
}

function atualizarLista(dataBusca) {
    const lista = document.getElementById("lista");
    lista.innerHTML = "";

    let all = getData();

    // Vincular índice real antes de ordenar
    let tasks = all
        .map((t, i) => ({ ...t, originalIndex: i }))
        .filter(t => t.data === dataBusca);

    // ===== ORDENAR POR HORÁRIO (CORREÇÃO DEFINITIVA) =====
    tasks.sort((a, b) => {

        if (a.hora === "Dia todo") return 1;
        if (b.hora === "Dia todo") return -1;

        const hA = (a.hora || "").toString().trim();
        const hB = (b.hora || "").toString().trim();

        if (!hA.includes(":")) return 1;
        if (!hB.includes(":")) return -1;

        const [h1, m1] = hA.split(":").map(x => Number(x));
        const [h2, m2] = hB.split(":").map(x => Number(x));

        const minA = h1 * 60 + m1;
        const minB = h2 * 60 + m2;

        return minA - minB;
    });

    // GERAR RESUMO
    let resumoTxt = `Resumo do dia ${dataBusca}\n`;

    tasks.forEach(t => {
        const li = document.createElement("li");

        li.innerHTML = `
            <div>
                <strong class="prio-${t.prioridade}">[${t.prioridade}]</strong>
                (${t.hora})<br>

                <b>${t.local}</b> — ${t.inquilino}<br>

                ${t.descricao}
                ${t.obs ? `<br><em>Obs: ${t.obs}</em>` : ""}
            </div>

            <div class="actions">
                <button onclick="editar(${t.originalIndex})">Editar</button>
                <button onclick="remover(${t.originalIndex})" class="del">Excluir</button>
            </div>
        `;

        lista.appendChild(li);

        resumoTxt += `• [${t.prioridade}] (${t.hora}) ${t.local} — ${t.inquilino}: ${t.descricao}`;
        if (t.obs) resumoTxt += ` | Obs: ${t.obs}`;
        resumoTxt += "\n";
    });

    document.getElementById("resumo").value = resumoTxt;
}

// ========== REMOVER ==========
function remover(indice) {
    let tasks = getData();
    tasks.splice(indice, 1);
    saveData(tasks);
    loadTasks();
}

// ========== EDITAR ==========
function editar(indice) {
    const tasks = getData();
    const t = tasks[indice];

    document.getElementById("editIndex").value = indice;

    document.getElementById("data").value = t.data;
    document.getElementById("hora").value = t.hora !== "Dia todo" ? t.hora.trim() : "";
    document.getElementById("diaTodo").checked = t.hora === "Dia todo";

    document.getElementById("local").value = t.local;
    document.getElementById("Inquilino").value = t.inquilino;
    document.getElementById("descricao").value = t.descricao;
    document.getElementById("obs").value = t.obs || "";
    document.getElementById("prioridade").value = t.prioridade;

    document.getElementById("btnAdd").classList.add("hidden");
    document.getElementById("btnSalvarEdicao").classList.remove("hidden");
    document.getElementById("btnCancelarEdicao").classList.remove("hidden");

    document.getElementById("formTitle").innerText = "Editar Serviço";
}

// ========== SALVAR EDIÇÃO ==========
document.getElementById("btnSalvarEdicao").addEventListener("click", () => {
    const index = document.getElementById("editIndex").value;
    let tasks = getData();

    tasks[index] = {
        data: document.getElementById("data").value,
        hora: document.getElementById("diaTodo").checked ? "Dia todo" : document.getElementById("hora").value.trim(),
        local: document.getElementById("local").value,
        inquilino: document.getElementById("Inquilino").value,
        descricao: document.getElementById("descricao").value,
        obs: document.getElementById("obs").value || "",
        prioridade: document.getElementById("prioridade").value
    };

    saveData(tasks);
    alert("Serviço atualizado!");
    limparFormulario();
    loadTasks();
});

// ========== CANCELAR EDIÇÃO ==========
document.getElementById("btnCancelarEdicao").addEventListener("click", limparFormulario);

function limparFormulario() {
    document.getElementById("formTitle").innerText = "Adicionar Serviço";
    document.getElementById("editIndex").value = "";

    document.getElementById("data").value = "";
    document.getElementById("hora").value = "";
    document.getElementById("diaTodo").checked = false;
    document.getElementById("local").value = "";
    document.getElementById("Inquilino").value = "";
    document.getElementById("descricao").value = "";
    document.getElementById("obs").value = "";
    document.getElementById("prioridade").value = "Média";

    document.getElementById("btnAdd").classList.remove("hidden");
    document.getElementById("btnSalvarEdicao").classList.add("hidden");
    document.getElementById("btnCancelarEdicao").classList.add("hidden");
}

// ========== COPIAR RESUMO ==========
document.getElementById("copiarResumo").addEventListener("click", () => {
    const texto = document.getElementById("resumo");
    texto.select();
    document.execCommand("copy");
    alert("Resumo copiado!");
});
// ========== ENVIAR RESUMO PELO WHATSAPP ==========
document.getElementById("btnWhats").addEventListener("click", () => {
    const texto = document.getElementById("resumo").value.trim();
    if (!texto) {
        alert("O resumo está vazio!");
        return;
    }

    const numero = "5511959967699"; // SEU NÚMERO

    const url = `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank");
});
