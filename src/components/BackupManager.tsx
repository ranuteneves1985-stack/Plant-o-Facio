/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from "react";
import { Shift, Location, SwapOffer } from "../types";
import { Download, Upload, Shield, Trash2, Heart, RotateCcw, ShieldAlert, Sparkles, Check } from "lucide-react";

interface BackupManagerProps {
  shifts: Shift[];
  locations: Location[];
  swaps: SwapOffer[];
  onImportBackup: (data: { shifts: Shift[]; locations: Location[]; swaps: SwapOffer[] }) => void;
  onClearAllData: () => void;
  onClearShiftsOnly: () => void;
  onResetToDemo: () => void;
}

export const BackupManager: React.FC<BackupManagerProps> = ({
  shifts,
  locations,
  swaps,
  onImportBackup,
  onClearAllData,
  onClearShiftsOnly,
  onResetToDemo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [confirmDemo, setConfirmDemo] = useState(false);
  const [confirmClearShifts, setConfirmClearShifts] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const handleExport = () => {
    const backupObj = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      locations,
      shifts,
      swaps,
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `plantao-facil-backup-${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setSuccessMsg("✓ Backup exportado com sucesso! Salve este arquivo em um local seguro.");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.locations && json.shifts) {
          onImportBackup({
            shifts: json.shifts,
            locations: json.locations,
            swaps: json.swaps || [],
          });
          setSuccessMsg("✓ Backup restaurado com sucesso! Sua agenda e configurações foram reestabelecidas.");
          setTimeout(() => setSuccessMsg(""), 4000);
        } else {
          alert("Erro: Arquivo JSON de backup inválido. Chaves fundamentais não localizadas.");
        }
      } catch (err) {
        alert("Erro ao decodificar arquivo JSON. Certifique-se de que o arquivo está íntegro.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Introduction banner */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight flex items-center gap-2">
          <Shield className="w-5 h-5 text-indigo-600" />
          <span>Configurações & Backup Local Blindado</span>
        </h2>
        <p className="text-sm text-gray-500 font-medium mt-0.5">
          Suas informações de escala e faturamento são salvas localmente no seu navegador. Nossos servidores não têm acesso aos seus dados privados. Garantia de privacidade e livre de anúncios.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-100/50 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2">
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export / Import Panel */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider block border-b border-gray-50 pb-2">
            Importar & Exportar Arquivo de Dados
          </h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Realize backups manuais dos seus plantões e finanças regularmente para evitar perdas acidentais de dados ao limpar o cache do navegador.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Export anchor */}
            <button
              onClick={handleExport}
              className="py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Savar Backup (.JSON)
            </button>

            {/* Import anchor */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-bold border border-gray-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Restaurar Backup
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFileChange}
              accept=".json"
              className="hidden"
            />
          </div>
        </div>

        {/* Danger zone / resets panel */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
          <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider block border-b border-gray-50 pb-2">
            Zona de Segurança / Redefinições
          </h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Precisa recomeçar do zero ou gostaria de carregar os dados simulados novamente para testar as telas de faturamento do aplicativo?
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Reset to demo */}
            {!confirmDemo ? (
              <button
                onClick={() => setConfirmDemo(true)}
                className="py-3 px-4 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Carregar Dados Demo
              </button>
            ) : (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col justify-between gap-2 text-center">
                <span className="text-[10px] text-amber-900 font-bold">Substituir escala por dados simulados?</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onResetToDemo();
                      setConfirmDemo(false);
                      setSuccessMsg("✓ Agenda restaurada com os dados de simulação de plantões.");
                      setTimeout(() => setSuccessMsg(""), 4000);
                    }}
                    className="flex-1 py-1.5 bg-amber-600 text-white rounded-lg text-[10px] font-bold"
                  >
                    Sim, carregar
                  </button>
                  <button
                    onClick={() => setConfirmDemo(false)}
                    className="flex-1 py-1.5 bg-white border border-amber-200 text-amber-800 rounded-lg text-[10px] font-bold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {/* Wipe only shifts/scale */}
            {!confirmClearShifts ? (
              <button
                onClick={() => setConfirmClearShifts(true)}
                className="py-3 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Apagar Apenas Escala
              </button>
            ) : (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex flex-col justify-between gap-2 text-center">
                <span className="text-[10px] text-rose-900 font-bold">Deseja realmente apagar a escala?</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onClearShiftsOnly();
                      setConfirmClearShifts(false);
                      setSuccessMsg("✓ Escala de plantões apagada com sucesso! (Seus locais de trabalho foram preservados).");
                      setTimeout(() => setSuccessMsg(""), 4000);
                    }}
                    className="flex-1 py-1.5 bg-rose-600 text-white rounded-lg text-[10px] font-bold"
                  >
                    Sim, apagar escala
                  </button>
                  <button
                    onClick={() => setConfirmClearShifts(false)}
                    className="flex-1 py-1.5 bg-white border border-rose-200 text-rose-700 rounded-lg text-[10px] font-bold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {/* Wipe completely */}
            {!confirmClearAll ? (
              <button
                onClick={() => setConfirmClearAll(true)}
                className="py-3 px-4 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer col-span-1 sm:col-span-2"
              >
                <Trash2 className="w-4 h-4" />
                Apagar Tudo (Limpar Tudo)
              </button>
            ) : (
              <div className="p-4 bg-red-50 border border-red-300 rounded-xl flex flex-col justify-between gap-2 text-center col-span-1 sm:col-span-2">
                <span className="text-xs text-red-900 font-bold">ATENÇÃO: Deseja apagar todos os plantões, postos e finanças?</span>
                <div className="flex gap-2 justify-center max-w-xs mx-auto w-full">
                  <button
                    onClick={() => {
                      onClearAllData();
                      setConfirmClearAll(false);
                      setSuccessMsg("✓ Todos os dados de plantões e postos foram expurgados.");
                      setTimeout(() => setSuccessMsg(""), 4000);
                    }}
                    className="flex-1 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg text-xs font-bold"
                  >
                    Sim, limpar tudo
                  </button>
                  <button
                    onClick={() => setConfirmClearAll(false)}
                    className="flex-1 py-2 bg-white border border-red-200 text-red-700 hover:bg-gray-50 rounded-lg text-xs font-bold"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Certifications and visual credits */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-2">
          <ShieldAlert className="w-4.5 h-4.5 text-indigo-500" />
          <span>Garantia de Aplicabilidade Sem Propaganda</span>
        </h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          Esta versão do **Plantão Fácil** foi totalmente reescrita por diretrizes de acessibilidade e transparência para os profissionais de saúde. Nós removemos todos os SDKs de anúncios e rastreamentos publicitários que prejudicavam a velocidade e o consumo de dados móveis do app original da Google Play Store.
        </p>
        <div className="flex flex-wrap gap-4 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
          <span className="flex items-center gap-1 text-emerald-600">✓ 100% Ad-Free (Sem Propaganda)</span>
          <span className="flex items-center gap-1 text-blue-600">✓ Blindagem de Privacidade</span>
          <span className="flex items-center gap-1 text-purple-600">✓ Backup Offline em JSON</span>
        </div>
      </div>
    </div>
  );
};
