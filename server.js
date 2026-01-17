const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const app = express();

// Configurações básicas
mongoose.set('bufferCommands', false);
app.set('view engine', 'ejs');
app.use(express.static('public')); 
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// --- CONEXÃO COM O BANCO ---
// Usei a string SRV (mais moderna). 
// OBS: Se sua senha tiver caracteres especiais (ex: @, :, /), eles podem quebrar a conexão.
const mongoURI = 'mongodb+srv://erickjajesus_db_user:Fj1cCxVJZpHz0Py3@cluster0.ceutuup.mongodb.net/barbearia?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(mongoURI, { 
    serverSelectionTimeoutMS: 5000, // Diminuí para falhar mais rápido se não conectar
    family: 4 // Mantive pois ajuda em algumas redes locais
})
.then(() => console.log("🔥 Banco de Dados Conectado com Sucesso!"))
.catch(err => {
    console.error("❌ Erro de Conexão:");
    console.error(err.message); // Mostra mensagem mais limpa
});

// --- MODELS ---
const Barbeiro = mongoose.model('Barbeiro', { nome: String, whatsapp: String });
const Servico = mongoose.model('Servico', { nome: String, preco: Number });
const Venda = mongoose.model('Venda', { 
    barbeiroId: String, nomeBarbeiro: String, total: Number, data: { type: Date, default: Date.now } 
});

// --- ROTAS ---
app.get('/', async (req, res) => {
    try {
        const hoje = new Date(); hoje.setHours(0,0,0,0);
        const vendas = await Venda.find({ data: { $gte: hoje } }).lean();
        const total = vendas.reduce((acc, v) => acc + v.total, 0);
        res.render('index', { 
            faturado: total, 
            atendimentos: vendas.length, 
            ticket: vendas.length > 0 ? (total/vendas.length).toFixed(2) : 0 
        });
    } catch (e) { 
        console.log("Erro na Home:", e.message);
        res.render('index', { faturado: 0, atendimentos: 0, ticket: 0 }); 
    }
});

app.get('/admin', async (req, res) => {
    try {
        const barbeiros = await Barbeiro.find();
        const servicos = await Servico.find();
        res.render('admin', { barbeiros, servicos });
    } catch (err) {
        res.status(500).send("Erro ao carregar painel: " + err.message);
    }
});

app.get('/atendimento', async (req, res) => {
    try {
        const barbeiros = await Barbeiro.find().lean();
        const servicos = await Servico.find().lean();
        res.render('atendimento', { barbeiros, servicos });
    } catch (e) { res.send("Erro ao carregar atendimentos."); }
});

// APIs e Ações
app.post('/api/venda', async (req, res) => { await new Venda(req.body).save(); res.json({ success: true }); });
app.post('/admin/barbeiro', async (req, res) => { await new Barbeiro(req.body).save(); res.redirect('/admin'); });
app.get('/admin/barbeiro/delete/:id', async (req, res) => { await Barbeiro.findByIdAndDelete(req.params.id); res.redirect('/admin'); });
app.post('/admin/servico', async (req, res) => { await new Servico(req.body).save(); res.redirect('/admin'); });
app.get('/admin/servico/delete/:id', async (req, res) => { await Servico.findByIdAndDelete(req.params.id); res.redirect('/admin'); });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Sistema rodando em http://localhost:${PORT}`));

app.get('/relatorios', async (req, res) => {
    try {
        // Define o período: últimos 7 dias
        const seteDiasAtras = new Date();
        seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);

        const vendasSemanais = await Venda.find({ 
            data: { $gte: seteDiasAtras } 
        }).lean();

        // Lógica para agrupar faturamento por barbeiro
        const resumoBarbeiros = {};
        vendasSemanais.forEach(venda => {
            if (!resumoBarbeiros[venda.nomeBarbeiro]) {
                resumoBarbeiros[venda.nomeBarbeiro] = 0;
            }
            resumoBarbeiros[venda.nomeBarbeiro] += venda.total;
        });

        res.render('relatorios', { 
            vendas: vendasSemanais, 
            resumoBarbeiros,
            totalGeral: vendasSemanais.reduce((acc, v) => acc + v.total, 0)
        });
    } catch (err) {
        res.status(500).send("Erro ao gerar relatório: " + err.message);
    
    }


    app.get('/relatorios/delete/:id', async (req, res) => {
    try {
        await Venda.findByIdAndDelete(req.params.id);
        res.redirect('/relatorios');
    } catch (err) {
        res.status(500).send("Erro ao excluir venda: " + err.message);
    }
});
// Rota para apagar uma venda específica
app.get('/relatorios/delete/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await Venda.findByIdAndDelete(id); // Comando que apaga no MongoDB
        res.redirect('/relatorios'); // Volta para a página de relatórios após apagar
    } catch (err) {
        console.error("Erro ao apagar item:", err.message);
        res.status(500).send("Erro ao excluir a venda.");
    }
});
});