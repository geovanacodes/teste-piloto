import React, { useEffect, useRef, useState } from 'react'
import { loadCases, priorities, statuses, storeCases } from './cases.js'

const emptyCase = { title: '', area: '', priority: 'Média', status: 'Pendente', steps: '', expected: '' }
const statusStyles = { Pendente: 'pending', Aprovado: 'passed', Falhou: 'failed' }
const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

function CaseForm({ testCase, onSave, onClose }) {
  const dialog = useRef(null)
  const [draft, setDraft] = useState(testCase ?? emptyCase)
  const [error, setError] = useState('')

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  function field(name) {
    return {
      name,
      value: draft[name],
      onChange: (event) => setDraft({ ...draft, [name]: event.target.value }),
    }
  }

  function submit(event) {
    event.preventDefault()
    const details = { ...draft, title: draft.title.trim(), area: draft.area.trim(),
      steps: draft.steps.trim(), expected: draft.expected.trim() }
    if (!details.title || !details.area || !details.steps || !details.expected) {
      setError('Preencha o título, a área, os passos e o resultado esperado.')
      return
    }
    onSave(details)
  }

  return (
    <dialog ref={dialog} aria-labelledby="form-title" onCancel={onClose}>
      <form onSubmit={submit}>
        <div className="dialog-heading">
          <h2 id="form-title">{testCase ? 'Editar caso de teste' : 'Novo caso de teste'}</h2>
          <button type="button" className="plain close" onClick={onClose} aria-label="Fechar formulário">×</button>
        </div>
        <label>Título<input {...field('title')} required maxLength={100} /></label>
        <label>Área<input {...field('area')} required maxLength={50} placeholder="Ex. Inventário" /></label>
        <div className="form-row">
          <label>Prioridade<select {...field('priority')}>{priorities.map((value) => <option key={value}>{value}</option>)}</select></label>
          <label>Status<select {...field('status')}>{statuses.map((value) => <option key={value}>{value}</option>)}</select></label>
        </div>
        <label>Passos<textarea {...field('steps')} required rows={3} maxLength={1500} /></label>
        <label>Resultado esperado<textarea {...field('expected')} required rows={2} maxLength={800} /></label>
        {error && <p role="alert" className="error">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary">Salvar caso</button>
        </div>
      </form>
    </dialog>
  )
}

function DeleteDialog({ testCase, onClose, onConfirm }) {
  const dialog = useRef(null)

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="delete-title" onCancel={onClose}>
      <h2 id="delete-title">Excluir caso de teste?</h2>
      <p>O caso “{testCase.title}” será excluído deste painel.</p>
      <div className="dialog-actions">
        <button className="secondary" onClick={onClose} autoFocus>Cancelar</button>
        <button className="danger" onClick={onConfirm}>Excluir caso</button>
      </div>
    </dialog>
  )
}

export default function App() {
  const [cases, setCases] = useState(loadCases)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [form, setForm] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [savedLocally, setSavedLocally] = useState(true)

  useEffect(() => {
    setSavedLocally(storeCases(cases))
  }, [cases])

  const visibleCases = cases.filter((test) =>
    (!statusFilter || test.status === statusFilter) &&
    normalize(test.title + ' ' + test.area).includes(normalize(query.trim())),
  )

  const metrics = [
    { label: 'Total de casos', value: cases.length, style: 'total', symbol: '▤' },
    ...statuses.map((status, index) => ({
      label: ['Pendentes', 'Aprovados', 'Falhas'][index],
      value: cases.filter((test) => test.status === status).length,
      style: statusStyles[status],
      symbol: ['◷', '✓', '!'][index],
    })),
  ]

  function saveCase(details) {
    if (details.id) {
      setCases((current) => current.map((test) => test.id === details.id ? details : test))
    } else {
      const newCase = { ...details, id: crypto.randomUUID() }
      setCases((current) => [newCase, ...current])
    }
    setForm(null)
  }

  function updateStatus(id, status) {
    setCases((current) => current.map((test) => test.id === id ? { ...test, status } : test))
  }

  return (
    <>
      <header className="site-header">
        <div className="wrap brand"><span className="brand-icon" aria-hidden="true">✓</span> Teste Piloto</div>
      </header>
      <main className="wrap">
        <section className="hero" aria-labelledby="page-title">
          <div>
            <h1 id="page-title">Painel de testes</h1>
            <p>Organize seus casos de teste e acompanhe o resultado de cada execução.</p>
          </div>
          <button className="primary" onClick={() => setForm({})}><span aria-hidden="true">＋</span> Novo caso</button>
        </section>

        {!savedLocally && <p role="alert" className="error">O navegador não conseguiu salvar as alterações. Elas ficarão disponíveis até você fechar ou recarregar a página.</p>}

        <dl className="metrics">
          {metrics.map(({ label, value, style, symbol }) => (
            <div className="metric" key={label}>
              <span className={'metric-icon ' + style} aria-hidden="true">{symbol}</span>
              <dt>{label}</dt><dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section className="panel" aria-labelledby="cases-heading">
          <div className="panel-top">
            <div>
              <h2 id="cases-heading">Casos de teste</h2>
              <p className="count" aria-live="polite">{visibleCases.length} de {cases.length} {cases.length === 1 ? 'caso' : 'casos'}</p>
            </div>
            <div className="filters">
              <input type="search" aria-label="Buscar por título ou área" placeholder="Buscar por título ou área" value={query} onChange={(event) => setQuery(event.target.value)} />
              <select aria-label="Filtrar por status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="">Todos os status</option>
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
          </div>

          {visibleCases.length === 0 ? (
            <p className="empty">{cases.length ? 'Nenhum caso corresponde à busca.' : 'Cadastre um caso de teste para começar.'}</p>
          ) : (
            <ul className="cases">
              {visibleCases.map((test) => (
                <li className="case-item" key={test.id}>
                  <div className="case-top">
                    <div className="case-name">
                      <h3>{test.title}</h3>
                      <p>{test.area} <span aria-hidden="true">·</span> Prioridade {test.priority.toLowerCase()}</p>
                    </div>
                    <div className="case-actions">
                      <select className={'status ' + statusStyles[test.status]} value={test.status} aria-label={'Status ' + test.title}
                        onChange={(event) => updateStatus(test.id, event.target.value)}>
                        {statuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                      <button className="plain" aria-label={'Editar ' + test.title} onClick={() => setForm({ test })}>Editar</button>
                      <button className="plain delete" aria-label={'Excluir ' + test.title} onClick={() => setDeleting(test)}>Excluir</button>
                    </div>
                  </div>
                  <details>
                    <summary>Ver cenário</summary>
                    <dl className="scenario">
                      <dt>Passos</dt><dd>{test.steps}</dd>
                      <dt>Resultado esperado</dt><dd>{test.expected}</dd>
                    </dl>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      {form && <CaseForm testCase={form.test} onSave={saveCase} onClose={() => setForm(null)} />}
      {deleting && <DeleteDialog testCase={deleting} onClose={() => setDeleting(null)} onConfirm={() => {
        setCases((current) => current.filter((test) => test.id !== deleting.id))
        setDeleting(null)
      }} />}
    </>
  )
}
