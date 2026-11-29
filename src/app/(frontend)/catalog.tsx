'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'

type Fee = { id: string | number; etapaEnsino: string; turno: string; valor: number; anoLetivo: number; ultimaAtualizacao: string }
export type School = {
  id: string | number; nome: string; slug: string; descricao: string; endereco: string;
  cidade: string; bairro: string; telefone?: string; demonstracao?: boolean;
  imagem?: { url?: string; alt?: string } | string | number | null; fees: Fee[];
}
type IconName = 'search' | 'pin' | 'book' | 'clock' | 'coin' | 'arrow' | 'compare' | 'check' | 'shield'
function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    book: <><path d="M12 6c-3-3-7-3-10-2v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2Z"/><path d="M12 6v15"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    coin: <><circle cx="12" cy="12" r="9"/><path d="M15 8h-5a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H9m3-10v12"/></>,
    arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
    compare: <><path d="M5 5v14m14-14v14M2 8l3-3 3 3m8 8 3 3 3-3M10 7h4m-4 10h4"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    shield: <><path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6l9-4Z"/><path d="m8 12 3 3 5-6"/></>,
  }
  return <svg className={`h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const minimum = (s: School) => s.fees.length ? Math.min(...s.fees.map(f => f.valor)) : Infinity
const unique = (a: string[]) => [...new Set(a)].join(' • ')

function SchoolImage({ school }: { school: School }) {
  const [failed, setFailed] = useState(false)
  const image = typeof school.imagem === 'object' ? school.imagem : null
  return <div className="relative h-48 overflow-hidden bg-[#e7ece5]">
    {image?.url && !failed ? <Image src={image.url} alt={image.alt || school.nome} fill sizes="(max-width: 800px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" onError={() => setFailed(true)} /> :
      <div className="flex h-full items-center justify-center text-[#67806d]"><Icon name="book" className="h-16 w-16" /></div>}
    {school.demonstracao && <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-[#374638]">Escola demonstrativa</span>}
  </div>
}

export default function Catalog({ schools }: { schools: School[] }) {
  const [view, setView] = useState('home')
  const [selected, setSelected] = useState<Array<string | number>>([])
  const [detail, setDetail] = useState<School | null>(null)
  const [location, setLocation] = useState('')
  const [stage, setStage] = useState('')
  const [shift, setShift] = useState('')
  const [price, setPrice] = useState('')
  const [filters, setFilters] = useState({ location: '', stage: '', shift: '', price: '' })
  const [sort, setSort] = useState('recommended')
  const [message, setMessage] = useState('')
  const navigate = (next: string) => { setView(next); setDetail(null); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const toggle = (school: School) => {
    if (selected.includes(school.id)) setSelected(selected.filter(id => id !== school.id))
    else if (selected.length < 3) { setSelected([...selected, school.id]); setMessage('') }
    else setMessage('Você pode comparar até 3 escolas. Remova uma para continuar.')
  }
  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const results = schools.filter(s => {
    const nearby = normalize(`${s.nome} ${s.bairro} ${s.cidade} ${s.endereco}`).includes(normalize(filters.location))
    return nearby && ((!filters.stage && !filters.shift && !filters.price) || s.fees.some(f => (!filters.stage || f.etapaEnsino === filters.stage) &&
      (!filters.shift || f.turno === filters.shift) && (!filters.price ||
        (filters.price === '500' ? f.valor <= 500 : filters.price === '1000' ? f.valor > 500 && f.valor <= 1000 :
          filters.price === '1500' ? f.valor > 1000 && f.valor <= 1500 : f.valor > 1500))))
  }).sort((a, b) => sort === 'price' ? minimum(a) - minimum(b) : sort === 'name' ? a.nome.localeCompare(b.nome) : 0)
  const compared = schools.filter(s => selected.includes(s.id))
  const search = (e: React.FormEvent) => {
    e.preventDefault(); setFilters({ location, stage, shift, price }); setView('results'); setDetail(null)
    setTimeout(() => document.getElementById('escolas')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }
  const active = 'text-[#9a6c14]'
  return <div className="min-h-screen overflow-x-hidden bg-[#fcfcfa] font-sans text-[#182d43]">
    <div className="bg-[#152f46] px-5 py-2.5 text-center text-xs tracking-wide text-white">Uma boa escolha começa com informação. <span className="ml-1 text-[#f2cc74]">Encontre o próximo capítulo da sua família.</span></div>
    <header className="border-b border-[#e8e9e6] bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 lg:px-10">
        <button onClick={() => navigate('home')} className="flex min-h-11 items-center gap-2.5" aria-label="ComparaEdu, início">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#17374e] text-[#f5cd76]"><Icon name="book" className="h-6 w-6" /></span>
          <span className="font-display text-2xl font-extrabold tracking-[-1px]">Compara<span className="text-[#aa791c]">Edu</span><span className="block text-left font-sans text-xs font-medium tracking-[1px] text-slate-600">ESCOLHAS QUE TRANSFORMAM</span></span>
        </button>
        <nav aria-label="Navegação principal" className="order-3 flex w-full gap-6 overflow-x-auto text-sm font-medium md:order-0 md:w-auto md:gap-7">
          {[['home', 'Início'], ['results', 'Buscar escolas'], ['compare', 'Comparar escolas'], ['about', 'Sobre a plataforma']].map(([key, label]) =>
            <button key={key} className={`min-h-11 shrink-0 border-b-2 ${view === key ? 'border-[#bb8c31] text-[#926816]' : 'border-transparent text-slate-600'} hover:text-[#17374e]`} onClick={() => navigate(key)}>{label}{key === 'compare' && selected.length > 0 ? ` (${selected.length})` : ''}</button>)}
        </nav>
        <button onClick={() => navigate('contact')} className="flex min-h-11 items-center gap-2 rounded-lg border border-[#dce2e6] px-4 text-sm font-semibold">Fale com a gente <Icon name="arrow" className="h-4 w-4" /></button>
      </div>
    </header>

    {detail ? <main className="mx-auto max-w-6xl px-6 py-12">
      <button onClick={() => { setDetail(null); setView('results') }} className="mb-7 min-h-11 text-sm font-semibold">← Voltar aos resultados</button>
      <div className="grid gap-10 md:grid-cols-2"><div className="overflow-hidden rounded-2xl"><SchoolImage school={detail} /></div>
        <div><p className="mb-3 text-sm font-semibold text-[#916614]">{detail.demonstracao ? 'INSTITUIÇÃO FICTÍCIA • DEMONSTRAÇÃO' : 'CONHEÇA A INSTITUIÇÃO'}</p><h1 className="font-display text-4xl font-bold">{detail.nome}</h1>
          <p className="my-5 leading-7 text-slate-600">{detail.descricao}</p><p className="mb-3 flex gap-2"><Icon name="pin" />{detail.endereco}, {detail.bairro}, {detail.cidade}</p><p className="text-sm">Contato: {detail.telefone || 'Não informado'}</p>
          <button aria-pressed={selected.includes(detail.id)} onClick={() => toggle(detail)} className="mt-6 min-h-11 rounded-lg bg-[#18394f] px-6 text-sm font-semibold text-white">{selected.includes(detail.id) ? 'Remover da comparação' : 'Adicionar à comparação'}</button>
        </div></div>
      <h2 className="mb-5 mt-12 text-2xl font-bold">Mensalidades por etapa e turno</h2>
      <div className="overflow-x-auto rounded-xl border border-slate-200"><table className="w-full text-left text-sm"><thead className="bg-[#f1f3f1]"><tr>{['Etapa de ensino', 'Turno', 'Mensalidade', 'Ano letivo', 'Atualização'].map(x => <th className="p-5" key={x}>{x}</th>)}</tr></thead>
        <tbody>{detail.fees.map(f => <tr key={f.id} className="border-t border-slate-200"><td className="p-5">{f.etapaEnsino}</td><td className="p-5">{f.turno}</td><td className="p-5 font-bold">{money(f.valor)}</td><td className="p-5">{f.anoLetivo}</td><td className="p-5">{new Date(f.ultimaAtualizacao).toLocaleDateString('pt-BR')}</td></tr>)}</tbody></table></div>
    </main> : view === 'home' || view === 'results' ? <>
      <section className="relative bg-[#f4f5ef]">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 pb-24 pt-14 md:grid-cols-[1.2fr_1fr] lg:px-10 lg:pb-28 lg:pt-16">
          <div className="relative z-10">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#dedfcf] bg-[#ebeee3] px-3 py-1.5 text-xs font-semibold tracking-wide text-[#496045]"><span className="h-1.5 w-1.5 rounded-full bg-[#688054]" /> MAIS CLAREZA PARA UMA GRANDE ESCOLHA</p>
            <h1 className="max-w-2xl font-display text-[40px] font-extrabold leading-[1.2] tracking-[-1.8px] lg:text-[52px]">O melhor futuro começa<br className="hidden lg:block" /> com a <span className="relative whitespace-nowrap text-[#a37523]">escolha certa.<span className="absolute -bottom-2 left-0 h-1 w-full rounded-full bg-[#e7c476]" /></span></h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-slate-600">Encontre, pesquise e compare escolas particulares em um só lugar. Mais informação para você, mais possibilidades para sua família.</p>
            <div className="mt-7 flex flex-wrap gap-5 text-xs font-medium text-slate-600">
              {['Busca gratuita', 'Comparação lado a lado', 'Escolha com confiança'].map(t => <span key={t} className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-[#617b50]" />{t}</span>)}
            </div>
          </div>
          <div className="relative hidden min-h-72 items-center justify-center md:flex" aria-hidden="true">
            <div className="absolute h-72 w-72 rounded-full border border-[#dadfce]" /><div className="absolute h-60 w-60 rounded-full bg-[#e5e9db]" />
            <div className="absolute left-6 top-4 -rotate-6 rounded-xl border border-[#e0e4d9] bg-white p-5 shadow-lg shadow-[#263d2a]/5">
              <div className="mb-4 flex items-center gap-3"><span className="rounded-lg bg-[#e7eee4] p-2 text-[#658157]"><Icon name="book" /></span><div><div className="h-2.5 w-24 rounded bg-[#354d5b]" /><div className="mt-2 h-2 w-16 rounded bg-[#dbe0dc]" /></div></div>
              <div className="flex items-end gap-3"><div className="h-12 w-8 rounded-t bg-[#e1e8da]" /><div className="h-16 w-8 rounded-t bg-[#b8c8a9]" /><div className="h-24 w-8 rounded-t bg-[#729268]" /><div className="h-20 w-8 rounded-t bg-[#dce5d4]" /></div>
              <p className="mt-3 text-xs font-medium text-slate-600">Mais possibilidades para comparar</p>
            </div>
            <div className="absolute right-0 top-24 rotate-6 rounded-xl border border-[#e4e1d5] bg-white px-6 py-5 shadow-xl shadow-[#263d2a]/5"><span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#fcf0cf] text-[#a37523]"><Icon name="shield" className="h-6 w-6" /></span><p className="font-display text-lg font-bold">Uma escolha<br />que faz sentido.</p><p className="mt-2 text-xs text-slate-600">Para sua família e seu bolso.</p></div>
            <span className="absolute -bottom-2 left-14 rounded-full bg-[#193c50] p-4 text-[#f3cc77] shadow-lg"><Icon name="search" className="h-7 w-7" /></span>
            <span className="absolute right-8 top-1 text-3xl text-[#be923e]">✧</span>
          </div>
        </div>
      </section>
      <div className="relative z-20 mx-auto -mt-12 max-w-7xl px-6 lg:px-10">
        <form onSubmit={search} className="rounded-xl border border-[#e6e7df] bg-white p-6 shadow-[0_8px_35px_-15px_#1a32442b]">
          <h2 className="mb-5 flex items-center gap-2 text-base font-bold"><Icon name="search" className="h-4 w-4 text-[#a37523]" /> Encontre a escola que combina com sua família</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.85fr_1fr_auto]">
            <label className="min-w-0 text-xs font-semibold">Localização<div className="mt-2 flex items-center gap-2 rounded-lg border border-[#dfe3e5] px-3 text-slate-600"><Icon name="pin" className="h-4 w-4" /><input aria-label="Cidade, região ou bairro" value={location} onChange={e => setLocation(e.target.value)} placeholder="Cidade, região ou bairro" className="min-h-12 w-full min-w-0 bg-transparent text-sm font-normal outline-none" /></div></label>
            {([{ label: 'Etapa de ensino', value: stage, change: setStage, icon: 'book', placeholder: 'Todas as etapas', options: ['Educação Infantil', 'Ensino Fundamental', 'Ensino Médio'] },
              { label: 'Turno', value: shift, change: setShift, icon: 'clock', placeholder: 'Todos os turnos', options: ['Matutino', 'Vespertino', 'Integral'] },
              { label: 'Mensalidade', value: price, change: setPrice, icon: 'coin', placeholder: 'Todas as faixas', options: ['Até R$ 500', 'R$ 500 a R$ 1.000', 'R$ 1.000 a R$ 1.500', 'Acima de R$ 1.500'] }] as const).map(field =>
              <label key={field.label} className="min-w-0 text-xs font-semibold">{field.label}<div className="mt-2 flex items-center gap-2 rounded-lg border border-[#dfe3e5] px-3 text-slate-600"><Icon name={field.icon} className="h-4 w-4" /><select aria-label={field.label} value={field.value} onChange={e => field.change(e.target.value)} className="min-h-12 w-full min-w-0 bg-transparent text-sm font-normal"><option value="">{field.placeholder}</option>{field.options.map((option, i) => <option key={option} value={field.icon === 'coin' ? ['500', '1000', '1500', 'more'][i] : option}>{option}</option>)}</select></div></label>)}
            <button className="flex min-h-12 items-center justify-center gap-2 self-end rounded-lg bg-[#eec675] px-6 text-sm font-bold text-[#253547] transition hover:bg-[#e2b65e]"><Icon name="search" className="h-4 w-4" />Buscar escolas</button>
          </div>
        </form>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-600"><Icon name="shield" className="h-3.5 w-3.5" /> Sem cadastro. Sem compromisso. Sua próxima escolha começa aqui.</p>
      </div>
      <main id="escolas" className="mx-auto max-w-7xl scroll-mt-6 px-6 pb-14 pt-12 lg:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div><p className={`mb-2 text-xs font-bold tracking-[1.8px] ${active}`}>EXPLORE AS POSSIBILIDADES</p><h2 className="font-display text-[28px] font-extrabold tracking-[-.7px]">{view === 'results' ? 'Resultados para sua família' : 'Boas escolas. Novas possibilidades.'}</h2><p className="mt-2 text-sm text-slate-600">{view === 'results' ? `${results.length} escolas encontradas com os filtros selecionados.` : 'Conheça algumas instituições e encontre a que faz sentido para você.'}</p></div>
          <select aria-label="Ordenar escolas" value={sort} onChange={e => setSort(e.target.value)} className="min-h-11 rounded-lg border border-[#dfe3e5] bg-white px-3 text-sm text-slate-600"><option value="recommended">Ordenar: Relevância</option><option value="price">Menor mensalidade</option><option value="name">Nome da escola</option></select>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {results.map(s => <article key={s.id} className="group min-w-0 overflow-hidden rounded-xl border border-[#e1e5e4] bg-white transition hover:shadow-lg hover:shadow-slate-200/40">
            <SchoolImage school={s} />
            <div className="p-5"><p className="mb-2 flex items-center gap-1.5 text-xs text-slate-600"><Icon name="pin" className="h-3.5 w-3.5" />{s.bairro} · {s.cidade}</p><h3 className="font-display text-xl font-extrabold">{s.nome}</h3>
              <div className="mt-4 space-y-2.5 text-sm text-slate-600"><p className="flex items-center gap-2"><Icon name="book" className="h-4 w-4" />{unique(s.fees.map(f => f.etapaEnsino)) || 'Etapas não informadas'}</p><p className="flex items-center gap-2"><Icon name="clock" className="h-4 w-4" />{unique(s.fees.map(f => f.turno)) || 'Turnos não informados'}</p></div>
              <div className="my-5 border-t border-[#eceeeb] pt-4"><p className="text-xs text-slate-600">Mensalidades a partir de</p><p className="mt-1 font-display text-[27px] font-extrabold tracking-tight">{Number.isFinite(minimum(s)) ? money(minimum(s)) : 'Consulte'}<span className="ml-1 font-sans text-sm font-normal text-slate-600">/mês</span></p></div>
              <button onClick={() => { setDetail(s); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#19394f] text-sm font-semibold text-white hover:bg-[#2a5068]">Ver detalhes <Icon name="arrow" className="h-4 w-4" /></button>
              <button aria-pressed={selected.includes(s.id)} onClick={() => toggle(s)} className={`mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium ${selected.includes(s.id) ? 'bg-[#eef3e9] text-[#3d642d]' : 'text-slate-600 hover:bg-[#f5f5ef]'}`}><Icon name={selected.includes(s.id) ? 'check' : 'compare'} className="h-4 w-4" />{selected.includes(s.id) ? 'Adicionada à comparação' : 'Adicionar à comparação'}</button>
            </div>
          </article>)}
        </div>
        {!results.length && <div className="rounded-xl border border-dashed border-slate-300 p-14 text-center"><h3 className="text-xl font-bold">Nenhuma escola encontrada</h3><p className="my-3 text-sm text-slate-600">Experimente outra localização ou amplie seus filtros.</p><button onClick={() => { setFilters({ location: '', stage: '', shift: '', price: '' }); setLocation(''); setStage(''); setShift(''); setPrice('') }} className="min-h-11 px-5 font-semibold underline">Limpar filtros</button></div>}
        <p className="mt-6 flex items-start justify-center gap-2 text-center text-xs leading-5 text-slate-600"><Icon name="shield" className="mt-0.5 h-4 w-4" />As instituições e os valores identificados como demonstrativos são fictícios e não representam ofertas reais.</p>
      </main>
      <section className="border-y border-[#e7e8df] bg-[#f3f4ee] px-6 py-12">
        <div className="mx-auto max-w-6xl"><div className="mb-8 text-center"><p className="text-xs font-bold tracking-[1.8px] text-[#966d23]">SIMPLES DO INÍCIO À ESCOLHA</p><h2 className="mt-2 font-display text-2xl font-extrabold">Encontre. Compare. Escolha melhor.</h2></div>
          <div className="grid gap-8 md:grid-cols-3">{[{ icon: 'search', title: '1. Encontre suas opções', text: 'Busque por localização, etapa de ensino, turno e mensalidade.' }, { icon: 'compare', title: '2. Compare com clareza', text: 'Veja as informações lado a lado, sem complicação.' }, { icon: 'check', title: '3. Dê o próximo passo', text: 'Escolha com mais confiança e fale diretamente com a escola.' }].map(item => <div key={item.title} className="flex gap-4"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#e2e2d5] bg-white text-[#966d23]"><Icon name={item.icon as IconName} /></span><div><h3 className="mb-2 text-sm font-bold">{item.title}</h3><p className="text-sm leading-6 text-slate-600">{item.text}</p></div></div>)}</div>
        </div>
      </section>
    </> : view === 'compare' ? <main className="mx-auto min-h-[60vh] max-w-7xl px-6 py-14 lg:px-10">
      <p className="mb-3 text-xs font-bold tracking-widest text-[#966d23]">LADO A LADO, TUDO FICA MAIS CLARO</p><h1 className="font-display text-4xl font-extrabold">Compare suas possibilidades</h1><p className="mb-8 mt-4 text-slate-600">Selecione de duas a três escolas nos resultados para comparar.</p>
      {compared.length < 2 ? <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center"><Icon name="compare" className="mx-auto mb-4 h-10 w-10" /><h2 className="text-xl font-bold">Escolha pelo menos duas escolas</h2><p className="my-4 text-sm text-slate-600">{selected.length} de 3 escolas selecionadas.</p><button onClick={() => navigate('results')} className="min-h-11 rounded-lg bg-[#19394f] px-6 text-white">Buscar escolas</button></div> :
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="bg-[#f1f3ed]"><th className="p-5">Informação</th>{compared.map(s => <th className="p-5" key={s.id}><span className="text-xl">{s.nome}</span><button onClick={() => toggle(s)} aria-label={`Remover ${s.nome}`} className="ml-4 min-h-11 px-2 text-slate-600">×</button></th>)}</tr></thead><tbody>{['Localização', 'Etapa de ensino', 'Turno', 'Mensalidade a partir de', 'Contato'].map((label, index) => <tr className="border-t border-slate-200" key={label}><th className="p-5">{label}</th>{compared.map(s => <td className={`p-5 ${index === 3 ? 'bg-[#f4f5eb] text-2xl font-bold text-[#385b32]' : 'text-slate-600'}`} key={s.id}>{[`${s.endereco}, ${s.bairro}, ${s.cidade}`, unique(s.fees.map(f => f.etapaEnsino)), unique(s.fees.map(f => f.turno)), Number.isFinite(minimum(s)) ? money(minimum(s)) : 'Consulte', s.telefone || 'Não informado'][index]}</td>)}</tr>)}</tbody></table><p className="p-5 text-xs text-slate-600">Valores iniciais; etapas e turnos podem diferir. Consulte o detalhamento de cada escola. Instituições demonstrativas não possuem ofertas reais.</p></div>}
    </main> : <main className="mx-auto min-h-[60vh] max-w-4xl px-6 py-20"><p className="mb-4 text-sm font-semibold tracking-widest text-[#966d23]">COMPARAEDU</p><h1 className="font-display text-4xl font-extrabold">{view === 'about' ? 'Informação para escolher melhor.' : 'Vamos conversar?'}</h1><p className="mt-6 text-lg leading-8 text-slate-600">{view === 'about' ? 'O ComparaEdu é uma plataforma de pesquisa e comparação de escolas particulares. Não somos uma escola e não realizamos matrículas. Reunimos localização, etapas, turnos e mensalidades para ajudar famílias a tomar uma decisão mais informada.' : 'Para dúvidas sobre mensalidades, vagas ou visitas, consulte o telefone disponível nos detalhes da instituição. O ComparaEdu não intermedeia matrículas nem pagamentos.'}</p><p className="mt-6 rounded-xl bg-[#f4f1e5] p-5 text-sm leading-7 text-[#6d571f]">Projeto acadêmico: as escolas marcadas como demonstrativas e seus valores são fictícios. O catálogo desta versão é gerenciado com Payload CMS.</p><button onClick={() => navigate('results')} className="mt-8 min-h-11 rounded-lg bg-[#19394f] px-6 text-white">Explorar escolas</button></main>}
    <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-8 text-xs text-slate-600 lg:px-10"><span className="font-display text-lg font-extrabold text-[#18394f]">Compara<span className="text-[#966d23]">Edu</span></span><p>© {new Date().getFullYear()} ComparaEdu. Educação é uma escolha que transforma.</p><a href="/admin" className="inline-flex min-h-11 items-center gap-2 hover:underline"><Icon name="shield" className="h-4 w-4" />Área administrativa</a></footer>
    {selected.length > 0 && view !== 'compare' && <div className="sticky bottom-4 z-40 mx-auto mb-4 flex w-[calc(100%-32px)] max-w-xl flex-wrap items-center justify-between gap-2 rounded-xl border border-[#466074] bg-[#19394f] p-4 text-white shadow-xl"><span className="text-sm"><strong>{selected.length} de 3</strong> escolas selecionadas</span><button onClick={() => navigate('compare')} className="flex min-h-11 items-center gap-2 rounded-lg bg-[#edc675] px-5 text-sm font-bold text-[#19394f]">Comparar escolas <Icon name="arrow" className="h-4 w-4" /></button></div>}
    {message && <div role="status" className="fixed bottom-24 left-1/2 z-50 w-[90%] max-w-lg -translate-x-1/2 rounded-lg bg-[#fff0cc] p-4 text-sm text-[#684e16]">{message}<button aria-label="Fechar aviso" onClick={() => setMessage('')} className="ml-2 min-h-11 px-3">×</button></div>}
  </div>
}
