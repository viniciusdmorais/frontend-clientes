//const API_URL = 'http://localhost:3000/clientes';
const API_URL = 'https://api-clientes-node-sqlite.onrender.com/clientes';

const formCliente = document.getElementById('formCliente');
const clienteId = document.getElementById('clienteId');
const nomeInput = document.getElementById('nome');
const cidadeInput = document.getElementById('cidade');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelar = document.getElementById('btnCancelar');

async function carregarClientes() {
  try {
    const resposta = await fetch(API_URL);
    const clientes = await resposta.json();

    const lista = document.getElementById('listaClientes');
    lista.innerHTML = '';

    clientes.forEach(cliente => {
      const li = document.createElement('li');

      li.innerHTML = `
        <strong>${cliente.nome}</strong> - ${cliente.cidade}
        <button onclick="prepararEdicao(${cliente.id}, '${cliente.nome}', '${cliente.cidade}')">Editar</button>
        <button onclick="deletarCliente(${cliente.id})">Deletar</button>
      `;

      lista.appendChild(li);
    });

  } catch (erro) {
    console.error('Erro ao buscar clientes:', erro);
  }
}

async function salvarCliente(event) {
  event.preventDefault();

  const nome = nomeInput.value;
  const cidade = cidadeInput.value;

  const cliente = { nome, cidade };

  try {
    if (clienteId.value) {
      await fetch(`${API_URL}/${clienteId.value}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cliente)
      });
    } else {
      await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cliente)
      });
    }

    limparFormulario();
    carregarClientes();

  } catch (erro) {
    console.error('Erro ao salvar cliente:', erro);
  }
}

function prepararEdicao(id, nome, cidade) {
  clienteId.value = id;
  nomeInput.value = nome;
  cidadeInput.value = cidade;

  btnSalvar.textContent = 'Atualizar';
  btnCancelar.style.display = 'inline-block';
}

function limparFormulario() {
  clienteId.value = '';
  nomeInput.value = '';
  cidadeInput.value = '';

  btnSalvar.textContent = 'Cadastrar';
  btnCancelar.style.display = 'none';
}

async function deletarCliente(id) {
  const confirmar = confirm('Tem certeza que deseja deletar este cliente?');

  if (!confirmar) return;

  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    carregarClientes();

  } catch (erro) {
    console.error('Erro ao deletar cliente:', erro);
  }
}

async function pesquisarCliente() {
  const id = document.getElementById('pesquisaId').value;
  const nome = document.getElementById('pesquisaNome').value;
  const resultado = document.getElementById('resultadoPesquisa');

  if (!id && !nome) {
    resultado.innerHTML = '<p>Digite um ID ou um nome para pesquisar.</p>';
    return;
  }

  const parametros = new URLSearchParams();

  if (id) parametros.append('id', id);
  if (nome) parametros.append('nome', nome);

  try {
    const resposta = await fetch(`${API_URL}?${parametros.toString()}`);
    const clientes = await resposta.json();

    if (clientes.length === 0) {
      resultado.innerHTML = '<p>Nenhum cliente encontrado.</p>';
      return;
    }

    resultado.innerHTML = clientes.map(cliente => `
      <p>
        <strong>ID:</strong> ${cliente.id} |
        <strong>Nome:</strong> ${cliente.nome} |
        <strong>Cidade:</strong> ${cliente.cidade}
      </p>
    `).join('');

  } catch (erro) {
    console.error('Erro ao pesquisar cliente:', erro);
  }
}

formCliente.addEventListener('submit', salvarCliente);
btnCancelar.addEventListener('click', limparFormulario);

carregarClientes();