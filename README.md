# Teste Piloto

Painel em React para gerenciar casos de teste manuais. Os exemplos usam cenários de um sistema de inventário de TI, como bloquear empréstimos duplicados e filtrar equipamentos disponíveis.

## Como rodar

Instale o Node.js (20.19+, 22.12+ ou uma versão LTS mais recente). Abra a pasta `teste-piloto` no VS Code e rode no terminal:

```bash
npm install
npm run dev
```

Abra o endereço exibido no terminal. Para gerar a versão estática, rode `npm run build`. Os arquivos para publicação ficarão em `dist/`.

## O que dá para fazer

- Cadastrar, editar e excluir casos com área, prioridade, passos e resultado esperado.
- Marcar cada caso como pendente, aprovado ou falhou.
- Buscar por título ou área, filtrar por status e acompanhar os totais.
- Recarregar o painel mantendo os dados gravados no navegador.

O painel começa com quatro casos fictícios. Os resultados são registrados manualmente e ficam no `localStorage` do navegador usado.

## Como o React entra no projeto

- **Componentes e props:** `App.jsx` organiza o painel e passa os dados e ações para os formulários.
- **`useState`:** guarda a lista, os filtros e os campos do formulário. Ao atualizar o estado, o React redesenha a interface.
- **Listas e filtros:** `filter` seleciona os casos visíveis e `map` monta cada item com uma chave estável.
- **`useEffect`:** sincroniza a lista com o `localStorage` e abre os diálogos nativos ao montá-los.
- **`cases.js`:** contém os dados de exemplo e as funções de leitura e escrita.

Para acompanhar o fluxo, cadastre um caso em **Novo caso**, procure `saveCase` em `src/App.jsx` e veja como `setCases` atualiza a lista e os totais.
