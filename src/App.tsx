import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Stethoscope, 
  Droplets, 
  Calculator, 
  Info, 
  AlertCircle, 
  ClipboardCheck,
  Zap,
  ArrowRight
} from 'lucide-react';

// Types for calculation results
interface CalculationResults {
  volume24hCota: number;
  volumeTotal12h: number;
  vazaoBomba: number;
  nacl12h_mEq: number;
  nacl12h_mL: number;
  kcl12h_mEq: number;
  kcl12h_mL: number;
  soroGlicosado12h_mL: number;
}

export default function App() {
  const [peso, setPeso] = useState<string>('');
  const [cota, setCota] = useState<string>('100');

  const results = useMemo((): CalculationResults | null => {
    const p = parseFloat(peso);
    const c = parseFloat(cota);

    if (isNaN(p) || p <= 0 || isNaN(c) || c <= 0) return null;

    // 1. Calculation of Total Base Volume for 24h (Holliday-Segar Rule)
    let volume24hBase = 0;
    if (p <= 10) {
      volume24hBase = p * 100;
    } else if (p <= 20) {
      volume24hBase = 1000 + ((p - 10) * 50);
    } else {
      volume24hBase = 1500 + ((p - 20) * 20);
    }

    // Safety ceiling (equivalent to max 120 mL/h)
    if (volume24hBase > 2880) volume24hBase = 2880;

    // Apply the quota (cota)
    const volume24hCota = volume24hBase * (c / 100);

    // Define 12-hour phase
    const volumeTotal12h = volume24hCota / 2;
    const vazaoBomba = volumeTotal12h / 12;

    // 2. Electrolyte Targets (Isotonic: 136 mEq/L Na, 25 mEq/L K)
    const volumeInLitros = volumeTotal12h / 1000;
    const nacl12h_mEq = 136 * volumeInLitros;
    const kcl12h_mEq = 25 * volumeInLitros;

    // 3. Conversion (NaCl 20% = 3.4 mEq/mL, KCl = 2.5 mEq/mL)
    const nacl12h_mL = nacl12h_mEq / 3.4;
    const kcl12h_mL = kcl12h_mEq / 2.5;

    // 4. Base Solution (Soro Glicosado 5%)
    let soroGlicosado12h_mL = volumeTotal12h - nacl12h_mL - kcl12h_mL;
    if (soroGlicosado12h_mL < 0) soroGlicosado12h_mL = 0;

    return {
      volume24hCota,
      volumeTotal12h,
      vazaoBomba,
      nacl12h_mEq,
      nacl12h_mL,
      kcl12h_mEq,
      kcl12h_mL,
      soroGlicosado12h_mL
    };
  }, [peso, cota]);

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200 mb-2">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Venóclise Pediátrica
          </h1>
          <p className="text-slate-500 max-w-md mx-auto">
            Calculadora de manutenção eletrolítica com meta isotônica (136 mEq/L).
          </p>
        </header>

        {/* Info Banner */}
        <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-xl flex items-start gap-3">
          <Zap className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">Padrão Ouro (AAP 2018)</p>
            <p className="text-xs text-emerald-700 leading-relaxed">
              Solução isotônica balanceada para prevenção de hiponatremia hospitalar em pacientes pediátricos.
            </p>
          </div>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="peso" className="block text-sm font-medium text-slate-700 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-slate-400" />
                Peso do Paciente (kg)
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="peso"
                  value={peso}
                  onChange={(e) => setPeso(e.target.value)}
                  placeholder="Ex: 15.5"
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-lg font-medium"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium uppercase tracking-wider">kg</span>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="cota" className="block text-sm font-medium text-slate-700 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-slate-400" />
                Cota Hídrica (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="cota"
                  value={cota}
                  onChange={(e) => setCota(e.target.value)}
                  placeholder="100"
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-lg font-medium"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {results ? (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-100">
                  <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">Vazão da Bomba (BIC)</p>
                  <p className="text-4xl font-black font-mono">
                    {results.vazaoBomba.toFixed(1)}
                    <span className="text-lg font-normal ml-1 opacity-80">mL/h</span>
                  </p>
                </div>
                <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-lg shadow-slate-200">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Volume Total (12h)</p>
                  <p className="text-4xl font-black font-mono">
                    {results.volumeTotal12h.toFixed(1)}
                    <span className="text-lg font-normal ml-1 opacity-60">mL</span>
                  </p>
                </div>
              </div>

              {/* Prescription Card */}
              <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xl shadow-slate-200/50">
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-blue-600" />
                    PRESCRIÇÃO SUGERIDA (12 HORAS)
                  </h3>
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest bg-white border border-slate-100 px-2 py-0.5 rounded">
                    Draft-Only
                  </div>
                </div>
                
                <div className="p-8 font-mono bg-white">
                  <ul className="space-y-4 text-slate-700">
                    <li className="flex items-baseline justify-between border-b border-dashed border-slate-100 pb-2">
                      <div className="flex flex-col">
                        <span className="text-sm">1. Soro Glicosado 5%</span>
                        <span className="text-[10px] text-slate-400">Solução base</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-bold">{results.soroGlicosado12h_mL.toFixed(1)}</span>
                        <span className="text-xs ml-1 font-normal opacity-60">mL</span>
                      </div>
                    </li>
                    <li className="flex items-baseline justify-between border-b border-dashed border-slate-100 pb-2">
                      <div className="flex flex-col">
                        <span className="text-sm">2. NaCl 20%</span>
                        <span className="text-[10px] text-slate-400 italic">Target: 3.4 mEq/mL</span>
                      </div>
                      <div className="text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-xl font-bold">{results.nacl12h_mL.toFixed(1)} <span className="text-xs font-normal opacity-60">mL</span></span>
                          <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-1.5 rounded">{results.nacl12h_mEq.toFixed(1)} mEq</span>
                        </div>
                      </div>
                    </li>
                    <li className="flex items-baseline justify-between border-b border-dashed border-slate-100 pb-2">
                      <div className="flex flex-col">
                        <span className="text-sm">3. KCl</span>
                        <span className="text-[10px] text-slate-400 italic">Target: 2.5 mEq/mL</span>
                      </div>
                      <div className="text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-xl font-bold">{results.kcl12h_mL.toFixed(1)} <span className="text-xs font-normal opacity-60">mL</span></span>
                          <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-1.5 rounded">{results.kcl12h_mEq.toFixed(1)} mEq</span>
                        </div>
                      </div>
                    </li>
                  </ul>

                  <div className="mt-8 p-4 bg-slate-900 rounded-2xl text-white flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Vazão BIC</p>
                      <p className="text-xl font-bold">{results.vazaoBomba.toFixed(1)} mL/h</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-700" />
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Total Bolsa</p>
                      <p className="text-xl font-bold">{results.volumeTotal12h.toFixed(1)} mL</p>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 bg-amber-50 flex items-center gap-3">
                  <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <p className="text-[10px] text-amber-800 leading-tight">
                    <strong>IMPORTANTE:</strong> Esta ferramenta é um apoio à prática clínica. 
                    Sempre verifique os cálculos manualmente antes de prescrever. 
                    Concentrações de ampolas podem variar entre hospitais.
                  </p>
                </div>
              </div>

              {/* Technical Summary */}
              <div className="bg-slate-100 rounded-2xl p-4 flex gap-4">
                <div className="flex-1 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Na Concentration</p>
                  <p className="text-xs font-semibold text-slate-600">136.0 mEq/L</p>
                </div>
                <div className="w-px bg-slate-200 self-stretch" />
                <div className="flex-1 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">K Concentration</p>
                  <p className="text-xs font-semibold text-slate-600">25.0 mEq/L</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center space-y-4"
            >
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                <Info className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-slate-400 text-sm italic">
                Insira o peso do paciente para visualizar a prescrição.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="pt-8 border-t border-slate-200 text-center">
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
            Holliday-Segar Formula • 100-50-20 Rule
          </p>
        </footer>
      </div>
    </div>
  );
}
