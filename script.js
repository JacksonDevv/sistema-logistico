let dadosZSD = [];

const inputArquivo = document.getElementById("zsd");
const barra = document.getElementById("progresso");

inputArquivo.addEventListener("change", function(e){
    const arquivo = e.target.files[0];
    if(!arquivo) return;

    barra.style.width = "10%";

    const reader = new FileReader();
    reader.onload = function(event){
        barra.style.width = "40%";

        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, {type:'array'});

        barra.style.width = "70%";

        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        dadosZSD = XLSX.utils.sheet_to_json(sheet,{defval:""});

        barra.style.width = "100%";
        setTimeout(()=>{
            barra.style.width="0%"
        },1000);

        console.log("Planilha carregada:", dadosZSD);
    };

    reader.readAsArrayBuffer(arquivo);
});

function pegarValor(linha, nomes){
    for(let nome of nomes){
        if(linha[nome] !== undefined){
            return linha[nome];
        }
    }
    return "";
}

// Converte letra em tipo
function letraParaTipo(letra){
    letra = letra.toLowerCase();
    switch(letra){
        case 'b': return "Bobina";
        case 's': return "Skid";
        case 'c': return "Cut-Size";
        case 'f': return "Resma";
        default: return "";
    }
}

// Pega a 8ª letra da descrição ignorando espaços
function oitavaLetra(descricao){
    const textoSemEspaco = descricao.replace(/\s/g,''); // remove todos os espaços
    return textoSemEspaco.charAt(7) || ""; // índice 7 = 8ª letra
}

function consultar(){
    const ordem = document.getElementById("ordem").value.toLowerCase();
    const item = document.getElementById("item").value.toLowerCase();
    const lote = document.getElementById("lote").value.toLowerCase();

    const tabela = document.getElementById("resultadoTabela");
    tabela.innerHTML = "";

    dadosZSD.forEach(linha => {
        const textoLinha = JSON.stringify(linha).toLowerCase();

        if(
            (ordem === "" || textoLinha.includes(ordem)) &&
            (item === "" || textoLinha.includes(item)) &&
            (lote === "" || textoLinha.includes(lote))
        ){
            const material = pegarValor(linha, ["Material", "MATNR"]);
            const descricao = pegarValor(linha, ["Descrição", "Descricao", "Material Description"]);

            // Pega a 8ª letra da descrição sem contar espaços
            const letraTipo = oitavaLetra(descricao);
            const tipo = letraParaTipo(letraTipo);

            const lotePlan = pegarValor(linha, ["Lote", "Batch", "Volume"]);
            const documento = pegarValor(linha, ["Documento", "Document"]);
            const data = pegarValor(linha, ["Data Criação Lote"]);
            const usuario = pegarValor(linha, ["Usuário","Usuario","User"]);
            const tappi = pegarValor(linha, ["Tappi Number","Order","Ordem"]);

            const tr = document.createElement("tr");

            tr.innerHTML = `
            <td>${material}</td>
            <td>${descricao}</td>
            <td>${tipo}</td>
            <td>${lotePlan}</td>
            <td>${documento}</td>
            <td>${data}</td>
            <td>${usuario}</td>
            <td>${tappi}</td>
            `;

            tabela.appendChild(tr);
        }
    });
}