'use client'

import React, { useState, useEffect } from 'react'
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  User,
} from 'firebase/auth'
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'

interface MensalidadeItem {
  serie: string
  turno: string
  valor: number
}

interface Escola {
  id: string
  nome: string
  bairro: string
  cidade: string
  endereco: string
  telefone: string
  site?: string
  descricao?: string
  mensalidades: MensalidadeItem[]
}

export default function PainelAdminPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loadingAuth, setLoadingAuth] = useState(true)

  // Login
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erroLogin, setErroLogin] = useState('')

  // Lista de Escolas
  const [escolas, setEscolas] = useState<Escola[]>([])
  const [carregandoDados, setCarregandoDados] = useState(false)
  const [salvando, setSalvando] = useState(false)

  // Formulário Nova Escola
  const [nome, setNome] = useState('')
  const [bairro, setBairro] = useState('')
  const [cidade, setCidade] = useState('Brasília')
  const [endereco, setEndereco] = useState('')
  const [telefone, setTelefone] = useState('')
  const [site, setSite] = useState('')
  const [descricao, setDescricao] = useState('')
  const [mensalidades, setMensalidades] = useState<MensalidadeItem[]>([
    { serie: 'Ensino Fundamental I', turno: 'Matutino', valor: 0 },
  ])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoadingAuth(false)
      if (currentUser) {
        carregarEscolas()
      }
    })
    return () => unsubscribe()
  }, [])

  async function carregarEscolas() {
    setCarregandoDados(true)
    try {
      const snapshot = await getDocs(collection(db, 'escolas'))
      const lista = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      })) as Escola[]
      setEscolas(lista)
    } catch (error) {
      console.error('Erro ao buscar escolas:', error)
    } finally {
      setCarregandoDados(false)
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setErroLogin('')
    try {
      await signInWithEmailAndPassword(auth, email, senha)
    } catch {
      setErroLogin('E-mail ou senha inválidos. Verifique no Firebase Authentication.')
    }
  }

  function adicionarLinhaMensalidade() {
    setMensalidades([
      ...mensalidades,
      { serie: '', turno: 'Matutino', valor: 0 },
    ])
  }

  function removerLinhaMensalidade(index: number) {
    setMensalidades(mensalidades.filter((_, i) => i !== index))
  }

  function atualizarMensalidade(
    index: number,
    campo: keyof MensalidadeItem,
    valor: string | number
  ) {
    const atualizadas = [...mensalidades]
    atualizadas[index] = { ...atualizadas[index], [campo]: valor }
    setMensalidades(atualizadas)
  }

  async function handleSalvarEscola(e: React.FormEvent) {
    e.preventDefault()
    if (!nome.trim()) return
    setSalvando(true)

    try {
      await addDoc(collection(db, 'escolas'), {
        nome,
        bairro,
        cidade,
        endereco,
        telefone,
        site,
        descricao,
        mensalidades: mensalidades.map((m) => ({
          ...m,
          valor: Number(m.valor) || 0,
        })),
        createdAt: serverTimestamp(),
      })

      // Limpar formulário
      setNome('')
      setBairro('')
      setEndereco('')
      setTelefone('')
      setSite('')
      setDescricao('')
      setMensalidades([{ serie: 'Ensino Fundamental I', turno: 'Matutino', valor: 0 }])

      await carregarEscolas()
      alert('Escola cadastrada com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar:', error)
      alert('Erro ao salvar escola. Verifique as regras do Firestore.')
    } finally {
      setSalvando(false)
    }
  }

  async function handleExcluirEscola(id: string, nomeEscola: string) {
    if (!confirm(`Deseja realmente excluir "${nomeEscola}"?`)) return
    try {
      await deleteDoc(doc(db, 'escolas', id))
      setEscolas(escolas.filter((esc) => esc.id !== id))
    } catch (error) {
      console.error('Erro ao excluir:', error)
      alert('Não foi possível excluir a escola.')
    }
  }

  if (loadingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-200">
        Carregando painel...
      </div>
    )
  }

  // Tela de Login
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-100 p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-5 shadow-xl"
        >
          <div>
            <h1 className="text-2xl font-bold">ComparaEdu Admin</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Entre com seu e-mail e senha cadastrados no Firebase.
            </p>
          </div>

          {erroLogin && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {erroLogin}
            </div>
          )}

          <div>
            <label className="block text-sm text-zinc-300 mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-blue-500 outline-none"
              placeholder="admin@comparaedu.com.br"
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-300 mb-1">Senha</label>
            <input
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-blue-500 outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium transition cursor-pointer"
          >
            Entrar no Painel
          </button>
        </form>
      </div>
    )
  }

  // Painel Autenticado
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
          <div>
            <h1 className="text-2xl font-bold">Painel ComparaEdu</h1>
            <p className="text-sm text-zinc-400">Logado como {user.email}</p>
          </div>
          <div className="flex gap-3">
            <a
              href="/"
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm transition"
            >
              Ver Site
            </a>
            <button
              onClick={() => signOut(auth)}
              className="px-4 py-2 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 text-sm transition cursor-pointer"
            >
              Sair
            </button>
          </div>
        </header>

        {/* Formulário de Cadastro */}
        <form
          onSubmit={handleSalvarEscola}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-lg font-semibold">Cadastrar Nova Escola</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Nome da Escola *</label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
                placeholder="Ex: Colégio Sigma"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1">Bairro / Região *</label>
              <input
                type="text"
                required
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
                placeholder="Ex: Asa Sul / São Sebastião"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1">Cidade</label>
              <input
                type="text"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1">Telefone</label>
              <input
                type="text"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
                placeholder="(61) 3333-0000"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-zinc-400 mb-1">Endereço Completo</label>
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-zinc-400 mb-1">Site Oficial (opcional)</label>
              <input
                type="url"
                value={site}
                onChange={(e) => setSite(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
                placeholder="https://..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-zinc-400 mb-1">Descrição / Diferenciais</label>
              <textarea
                rows={3}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800"
                placeholder="Ensino bilíngue, esportes, metodologia..."
              />
            </div>
          </div>

          {/* Mensalidades */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-zinc-300">
                Mensalidades por Série / Turno
              </label>
              <button
                type="button"
                onClick={adicionarLinhaMensalidade}
                className="text-xs px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 cursor-pointer"
              >
                + Adicionar Série
              </button>
            </div>

            {mensalidades.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                <input
                  type="text"
                  placeholder="Série (ex: Ensino Médio)"
                  value={item.serie}
                  onChange={(e) => atualizarMensalidade(idx, 'serie', e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                />
                <select
                  value={item.turno}
                  onChange={(e) => atualizarMensalidade(idx, 'turno', e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                >
                  <option value="Matutino">Matutino</option>
                  <option value="Vespertino">Vespertino</option>
                  <option value="Integral">Integral</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Valor (R$)"
                  value={item.valor || ''}
                  onChange={(e) => atualizarMensalidade(idx, 'valor', e.target.value)}
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm"
                />
                {mensalidades.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removerLinhaMensalidade(idx)}
                    className="text-xs text-red-400 hover:underline text-left md:text-center cursor-pointer"
                  >
                    Remover
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 font-medium transition cursor-pointer"
          >
            {salvando ? 'Salvando...' : 'Salvar Escola'}
          </button>
        </form>

        {/* Lista de Escolas Cadastradas */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">
            Escolas Cadastradas ({escolas.length})
          </h2>

          {carregandoDados ? (
            <p className="text-zinc-400 text-sm">Carregando escolas...</p>
          ) : escolas.length === 0 ? (
            <p className="text-zinc-400 text-sm">Nenhuma escola cadastrada ainda.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {escolas.map((escola) => (
                <div
                  key={escola.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-bold text-lg">{escola.nome}</h3>
                    <p className="text-sm text-zinc-400">
                      {escola.bairro} — {escola.cidade}
                    </p>
                    {escola.mensalidades?.length > 0 && (
                      <ul className="mt-3 space-y-1 text-xs text-zinc-300">
                        {escola.mensalidades.map((m, i) => (
                          <li key={i}>
                            • {m.serie} ({m.turno}):{' '}
                            <strong>R$ {Number(m.valor).toFixed(2)}</strong>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <button
                    onClick={() => handleExcluirEscola(escola.id, escola.nome)}
                    className="self-start text-xs px-3 py-1.5 rounded bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                  >
                    Excluir Escola
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
