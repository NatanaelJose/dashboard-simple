import { useState, useEffect } from 'react'

function App() {
  const [salario, setSalario] = useState(5000)
  const [categorias, setCategorias] = useState([
    { nome: 'Liberdade Financeira', valor: 25, cor: '#8B5CF6' },
    { nome: 'Custos Fixos', valor: 30, cor: '#3B82F6' },
    { nome: 'Conforto', valor: 15, cor: '#EC4899' },
    { nome: 'Metas', valor: 15, cor: '#A78BFA' },
    { nome: 'Prazeres', valor: 10, cor: '#F97316' },
    { nome: 'Conhecimento', valor: 5, cor: '#EAB308' },
  ])
  const [ultimoSalvo, setUltimoSalvo] = useState(null)
  const [mostrarToast, setMostrarToast] = useState(false)

  const valoresIniciais = [
    { nome: 'Liberdade Financeira', valor: 25, cor: '#8B5CF6' },
    { nome: 'Custos Fixos', valor: 30, cor: '#3B82F6' },
    { nome: 'Conforto', valor: 15, cor: '#EC4899' },
    { nome: 'Metas', valor: 15, cor: '#A78BFA' },
    { nome: 'Prazeres', valor: 10, cor: '#F97316' },
    { nome: 'Conhecimento', valor: 5, cor: '#EAB308' },
  ]

  // Carregar do localStorage ao iniciar
  useEffect(() => {
    const dadosSalvos = localStorage.getItem('orcamento-dashboard')
    if (dadosSalvos) {
      try {
        const dados = JSON.parse(dadosSalvos)
        if (dados.salario) setSalario(dados.salario)
        if (dados.categorias) setCategorias(dados.categorias)
        if (dados.dataHora) setUltimoSalvo(dados.dataHora)
      } catch (e) {
        console.error('Erro ao carregar dados salvos:', e)
      }
    }
  }, [])

  // Salvar no localStorage
  const salvarDados = () => {
    const dataHora = new Date().toLocaleString('pt-BR')
    const dados = {
      salario,
      categorias,
      dataHora
    }
    localStorage.setItem('orcamento-dashboard', JSON.stringify(dados))
    setUltimoSalvo(dataHora)
    setMostrarToast(true)
    setTimeout(() => setMostrarToast(false), 3000)
  }

  // Carregar último setup salvo
  const carregarUltimoSetup = () => {
    const dadosSalvos = localStorage.getItem('orcamento-dashboard')
    if (dadosSalvos) {
      try {
        const dados = JSON.parse(dadosSalvos)
        if (dados.salario) setSalario(dados.salario)
        if (dados.categorias) setCategorias(dados.categorias)
        if (dados.dataHora) setUltimoSalvo(dados.dataHora)
      } catch (e) {
        console.error('Erro ao carregar dados salvos:', e)
      }
    }
  }

  // Limpar dados salvos
  const limparDadosSalvos = () => {
    localStorage.removeItem('orcamento-dashboard')
    setUltimoSalvo(null)
  }

  const handleSliderChange = (index, novoValor) => {
    novoValor = parseInt(novoValor)
    const valorAtual = categorias[index].valor
    const diferenca = novoValor - valorAtual
    
    if (diferenca === 0) return

    const novasCategorias = categorias.map(cat => ({ ...cat }))
    novasCategorias[index].valor = novoValor

    const outrosIndices = categorias
      .map((_, i) => i)
      .filter(i => i !== index)

    const totalOutros = outrosIndices.reduce((acc, i) => acc + categorias[i].valor, 0)

    if (totalOutros === 0 && diferenca > 0) {
      return
    }

    if (diferenca > 0) {
      let sobra = diferenca
      
      for (let i = 0; i < outrosIndices.length && sobra > 0; i++) {
        const idx = outrosIndices[i]
        const valorOriginal = categorias[idx].valor
        
        if (totalOutros > 0 && valorOriginal > 0) {
          const proporcao = valorOriginal / totalOutros
          let tirar = Math.round(diferenca * proporcao)
          tirar = Math.min(tirar, novasCategorias[idx].valor)
          novasCategorias[idx].valor -= tirar
          sobra -= tirar
        }
      }
      
      while (sobra > 0) {
        let tirou = false
        for (const idx of outrosIndices) {
          if (novasCategorias[idx].valor > 0 && sobra > 0) {
            novasCategorias[idx].valor -= 1
            sobra -= 1
            tirou = true
          }
        }
        if (!tirou) break
      }
    } else {
      let adicionar = -diferenca
      
      for (let i = 0; i < outrosIndices.length && adicionar > 0; i++) {
        const idx = outrosIndices[i]
        const valorOriginal = categorias[idx].valor
        
        if (totalOutros > 0) {
          const proporcao = valorOriginal / totalOutros
          let add = Math.round((-diferenca) * proporcao)
          novasCategorias[idx].valor += add
          adicionar -= add
        }
      }
      
      if (adicionar > 0) {
        novasCategorias[outrosIndices[0]].valor += adicionar
      }
    }

    const totalAtual = novasCategorias.reduce((acc, cat) => acc + cat.valor, 0)
    const ajusteFinal = 100 - totalAtual
    
    if (ajusteFinal !== 0) {
      for (const idx of outrosIndices) {
        if (novasCategorias[idx].valor + ajusteFinal >= 0) {
          novasCategorias[idx].valor += ajusteFinal
          break
        }
      }
    }

    setCategorias(novasCategorias)
  }

  const resetarValores = () => {
    setCategorias(valoresIniciais.map(cat => ({ ...cat })))
    setSalario(5000)
  }

  const formatarMoeda = (valor) => {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  const gerarGradiente = () => {
    let gradiente = ''
    let acumulado = 0
    const categoriasComValor = categorias.filter(cat => cat.valor > 0)
    
    categoriasComValor.forEach((cat, index) => {
      const inicio = acumulado
      const fim = acumulado + cat.valor
      gradiente += `${cat.cor} ${inicio}% ${fim}%`
      if (index < categoriasComValor.length - 1) gradiente += ', '
      acumulado = fim
    })
    
    return gradiente ? `conic-gradient(${gradiente})` : '#3f3f46'
  }

  const total = categorias.reduce((acc, cat) => acc + cat.valor, 0)

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Toast de confirmação */}
        {mostrarToast && (
          <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
            ✓ Configurações salvas com sucesso!
          </div>
        )}

        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Metas</h1>
            <p className="text-gray-400">Aqui você pode visualizar todas suas metas</p>
          </div>
          {ultimoSalvo && (
            <div className="text-right">
              <p className="text-xs text-gray-500">Último salvamento</p>
              <p className="text-sm text-gray-400">{ultimoSalvo}</p>
            </div>
          )}
        </div>

        {/* Input de Salário */}
        <div className="bg-zinc-900 rounded-xl p-6 mb-6">
          <label className="block text-lg font-semibold mb-3">Seu Salário Mensal</label>
          <div className="flex items-center gap-4">
            <span className="text-gray-400">R$</span>
            <input
              type="number"
              value={salario}
              onChange={(e) => setSalario(parseFloat(e.target.value) || 0)}
              className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-xl font-semibold w-full max-w-xs focus:outline-none focus:border-yellow-500 transition-colors"
              placeholder="Digite seu salário"
            />
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Visualização de Uso - Donut Chart */}
          <div className="bg-zinc-900 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-6">Visualização de uso</h2>
            
            {/* Donut Chart */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div
                  className="w-64 h-64 rounded-full"
                  style={{
                    background: gerarGradiente(),
                  }}
                >
                  <div className="absolute inset-8 bg-zinc-900 rounded-full flex items-center justify-center flex-col">
                    <span className="text-4xl font-bold">{total}%</span>
                    <span className="text-gray-400">Total</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Legenda */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {categorias.map((cat, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cat.cor, opacity: cat.valor > 0 ? 1 : 0.3 }}
                  />
                  <span className={`text-sm ${cat.valor > 0 ? 'text-gray-300' : 'text-gray-600'}`}>
                    {cat.nome}
                  </span>
                </div>
              ))}
            </div>

            {/* Botões de Controle */}
            <div className="space-y-2">
              <button
                onClick={resetarValores}
                className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors text-gray-300"
              >
                Resetar Valores
              </button>
              {ultimoSalvo && (
                <button
                  onClick={carregarUltimoSetup}
                  className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors text-blue-400"
                >
                  🔄 Carregar Último Setup Salvo
                </button>
              )}
            </div>
          </div>

          {/* Controle de Orçamento - Sliders */}
          <div className="bg-zinc-900 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-6">Controle de Orçamento</h2>
            
            <div className="space-y-5">
              {categorias.map((cat, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-300">{cat.nome}</span>
                    <div className="text-right">
                      <span className="text-white font-medium">{cat.valor}%</span>
                      <span className="text-gray-500 text-sm ml-2">
                        ({formatarMoeda((salario * cat.valor) / 100)})
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={cat.valor}
                    onChange={(e) => handleSliderChange(index, e.target.value)}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, ${cat.cor} 0%, ${cat.cor} ${cat.valor}%, #3f3f46 ${cat.valor}%, #3f3f46 100%)`,
                    }}
                  />
                </div>
              ))}
            </div>

            {/* Info */}
            <div className="mt-4 p-3 rounded-lg bg-zinc-800/50 text-sm text-gray-400">
              💡 Os valores se ajustam automaticamente para sempre totalizar 100%
            </div>

            {/* Botão Salvar */}
            <button
              className="w-full py-4 mt-6 bg-yellow-500 hover:bg-yellow-400 text-black font-semibold rounded-lg transition-colors"
              onClick={salvarDados}
            >
              💾 Salvar Configurações
            </button>

            {ultimoSalvo && (
              <button
                onClick={limparDadosSalvos}
                className="w-full py-2 mt-2 text-red-400 hover:text-red-300 text-sm transition-colors"
              >
                🗑️ Limpar dados salvos
              </button>
            )}
          </div>
        </div>

        {/* Resumo dos Valores */}
        <div className="bg-zinc-900 rounded-xl p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Resumo da Distribuição</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categorias.map((cat, index) => (
              <div
                key={index}
                className="p-4 rounded-lg text-center"
                style={{ backgroundColor: `${cat.cor}20` }}
              >
                <div
                  className="w-3 h-3 rounded-full mx-auto mb-2"
                  style={{ backgroundColor: cat.cor }}
                />
                <p className="text-xs text-gray-400 mb-1">{cat.nome}</p>
                <p className="text-lg font-bold" style={{ color: cat.cor }}>
                  {formatarMoeda((salario * cat.valor) / 100)}
                </p>
                <p className="text-xs text-gray-500">{cat.valor}%</p>
              </div>
            ))}
          </div>
          
          {/* Total */}
          <div className="mt-4 pt-4 border-t border-zinc-700 flex justify-between items-center">
            <span className="text-gray-400">Total do Salário:</span>
            <span className="text-2xl font-bold text-yellow-500">{formatarMoeda(salario)}</span>
          </div>
        </div>
      </div>

      {/* Custom Styles para Range Input */}
      <style>{`
        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        .slider::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  )
}

export default App