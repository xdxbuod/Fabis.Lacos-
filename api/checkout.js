export default async function handler(req, res) {
    // 1. Bloqueia qualquer tentativa de acesso que não seja do botão de checkout (POST)
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Método não permitido' });
    }

    try {
        // 2. Puxa a sua chave secreta da InfinitePay (que ficará escondida na Vercel)
        const API_KEY = process.env.INFINITEPAY_API_KEY;

        if (!API_KEY) {
            console.error("ERRO: A chave da API não foi configurada nas variáveis da Vercel.");
            return res.status(500).json({ error: "Erro de configuração no servidor." });
        }

        // 3. Pega os dados exatos que o seu site enviou (o handle e os items)
        const payload = req.body;

        // 4. Faz a comunicação segura com a InfinitePay
        const response = await fetch("https://api.infinitepay.io/invoices/public/checkout/links", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                // Aqui a sua chave secreta é enviada de forma invisível para o cliente
                "Authorization": `Bearer ${API_KEY}` 
            },
            body: JSON.stringify(payload)
        });

        // 5. Recebe a resposta da InfinitePay (que contém o link de pagamento)
        const data = await response.json();

        if (!response.ok) {
            console.error("Erro retornado pela InfinitePay:", data);
            return res.status(response.status).json(data);
        }

        // 6. Devolve o link gerado de volta para o seu site abrir o Modal
        return res.status(200).json(data);

    } catch (error) {
        console.error("Erro interno no servidor da Vercel:", error);
        return res.status(500).json({ error: "Erro interno no servidor." });
    }
}