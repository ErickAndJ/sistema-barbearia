// public/js/main.js
function confirmarExclusao(event) {
    if (!confirm("Tem certeza que deseja excluir este item? Esta ação não pode ser desfeita.")) {
        event.preventDefault(); // Cancela o clique se o usuário clicar em "Cancelar"
    }
}

// Aplica a função a todos os links de excluir
document.querySelectorAll('.text-red-500').forEach(botao => {
    botao.addEventListener('click', confirmarExclusao);
});

// Limpa o campo de WhatsApp para aceitar apenas números
const inputWhats = document.querySelector('input[name="whatsapp"]');
if (inputWhats) {
    inputWhats.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, ''); // Remove tudo que não for número
    });
}