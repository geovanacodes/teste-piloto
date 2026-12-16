export const statuses = ['Pendente', 'Aprovado', 'Falhou']
export const priorities = ['Baixa', 'Média', 'Alta']

export const examples = [
  { id: 'demo-1', title: 'Bloquear empréstimo duplicado', area: 'Empréstimos', priority: 'Alta', status: 'Aprovado',
    steps: '1. Registre um empréstimo para o notebook.\n2. Tente emprestar o mesmo notebook novamente.',
    expected: 'O sistema bloqueia o segundo empréstimo e informa que o equipamento está em uso.' },
  { id: 'demo-2', title: 'Registrar devolução de equipamento', area: 'Empréstimos', priority: 'Alta', status: 'Pendente',
    steps: '1. Abra um empréstimo ativo.\n2. Registre a devolução.',
    expected: 'O equipamento volta a ficar disponível e a devolução aparece no histórico.' },
  { id: 'demo-3', title: 'Filtrar equipamentos disponíveis', area: 'Inventário', priority: 'Média', status: 'Falhou',
    steps: '1. Abra o inventário.\n2. Aplique o filtro de disponibilidade.',
    expected: 'A lista exibe somente os equipamentos disponíveis.' },
  { id: 'demo-4', title: 'Validar campos obrigatórios do cadastro', area: 'Inventário', priority: 'Média', status: 'Pendente',
    steps: '1. Abra o formulário de equipamento.\n2. Tente salvar com os campos vazios.',
    expected: 'O sistema indica os campos obrigatórios e impede o cadastro.' },
]

const storageKey = 'teste-piloto.cases.v1'

export function loadCases() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return Array.isArray(saved) ? saved : examples
  } catch {
    return examples
  }
}

export function storeCases(cases) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cases))
    return true
  } catch {
    return false
  }
}
