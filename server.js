const express = require('express');
const app = express();
const data = require('./data.json');

app.use(express.json());

// Middleware de validação
const validateClientData = (req, res, next) => {
    const { nome, email } = req.body;
    
    if (!nome || !email) {
        return res.status(400).json({
            error: "Dados incompletos",
            required: ["nome", "email"]
        });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            error: "Email inválido"
        });
    }
    
    next();
};

app.get("/clients", (req, res) => {
    res.json({
        count: data.length,
        clients: data
    });
});

app.get("/clients/:id", function(req, res){
    const { id } = req.params;
    const client = data.find(cli => cli.id === parseInt(id));

    if (!client) {
        return res.status(404).json({
            error: "Cliente não encontrado",
            id: id
        });
    }
    res.json(client);
});

// POST create new client
app.post("/clients", (req, res) => {
    const { nome, email } = req.body;
    
    // Simular criação no "banco"
    const newClient = {
        id: data.length + 1,
        nome,
        email,
        createdAt: new Date().toISOString()
    };
    
    data.push(newClient);
    
    res.status(201).json({
        message: "Cliente criado com sucesso",
        client: newClient
    });
});

app.put("/clients/:id", validateClientData, (req, res) => {
    const { id } = req.params;
    const clientIndex = data.findIndex(cli => cli.id === parseInt(id));

    if (clientIndex === -1) {
        return res.status(404).json({
            error: "Cliente não encontrado para atualização",
            id: id
        });
    }
    const { nome, email } = req.body;
    // Atualizar cliente
    data[clientIndex] = {
        ...data[clientIndex],
        nome,
        email,
        updatedAt: new Date().toISOString()
    };
    res.json({
        message: "Cliente atualizado com sucesso",
        client: data[clientIndex]
    });
});

// DELETE client
app.delete("/clients/:id", (req, res) => {
    const { id } = req.params;
    const clientIndex = data.findIndex(cli => cli.id === parseInt(id));

    if (clientIndex === -1) {
        return res.status(404).json({
            error: "Cliente não encontrado para exclusão",
            id: id
        });
    }

    const deletedClient = data.splice(clientIndex, 1)[0];
    
    res.json({
        message: "Cliente deletado com sucesso",
        client: deletedClient
    });
});

// Error handling
app.use((error, req, res, next) => {
    console.error('Error:', error);
    res.status(500).json({
        error: "Erro interno do servidor",
        message: error.message
    });
});

app.use((req, res) => {
    res.status(404).json({
        error: "Endpoint não encontrado",
        path: req.path,
        method: req.method
    });
});


app.listen(3000, () => {
    console.log('Server is running');
});
