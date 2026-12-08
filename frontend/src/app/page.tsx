'use client';

import React, { useEffect, useState } from 'react';

interface StudyRecord {
  id: number;
  subjectCode: string;
  modality: string;
  fileName: string;
  fileHashSha256: string;
  status: 'PROCESSED' | 'CACHED_REUSE';
  cacheHit: boolean;
  createdAt: string;
}

interface AuditLog {
  id: number;
  action: 'STUDY_PROCESSED' | 'PIPELINE_CACHED_REUSE';
  subjectCode: string;
  fileHashSha256: string;
  timestamp: string;
}

const API_BASE = 'http://localhost:3001';

export default function HomePage() {
  const [subjectCode, setSubjectCode] = useState('sub-0001');
  const [modality, setModality] = useState('MRI_T1W');
  const [fileName, setFileName] = useState('t1w.nii.gz');
  const [rawContent, setRawContent] = useState('conteudo-exame-01');

  const [studies, setStudies] = useState<StudyRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [lastResult, setLastResult] = useState<StudyRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadDashboardData() {
    try {
      setErrorMsg(null);
      const [studiesRes, logsRes] = await Promise.all([
        fetch(`${API_BASE}/studies`),
        fetch(`${API_BASE}/audit-logs`),
      ]);

      if (!studiesRes.ok || !logsRes.ok) {
        throw new Error('Falha ao consultar o back-end NestJS.');
      }

      const studiesJson = await studiesRes.json();
      const logsJson = await logsRes.json();

      setStudies(studiesJson.items || []);
      setAuditLogs(logsJson.items || []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} Verifique se o NestJS está rodando em ${API_BASE}.`
          : 'Erro inesperado ao carregar dados.',
      );
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch(`${API_BASE}/studies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectCode,
          modality,
          fileName,
          rawContent,
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro HTTP ${response.status} ao enviar estudo.`);
      }

      const result: StudyRecord = await response.json();
      setLastResult(result);
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Falha ao enviar estudo para a API.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="border-b border-slate-800 pb-4">
          <h1 className="text-2xl font-bold tracking-tight">
            BIP-Brain AIR — Protótipo de Auditoria e Cache (Next.js + NestJS)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Envie um exame simulado para calcular o hash SHA-256 no back-end e verificar{' '}
            <code className="text-emerald-400">PROCESSED</code> vs.{' '}
            <code className="text-amber-400">CACHED_REUSE</code>.
          </p>
        </header>

        {errorMsg && (
          <div className="rounded-lg border border-red-700 bg-red-950/60 p-4 text-sm text-red-200">
            {errorMsg}
          </div>
        )}

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4"
          >
            <h2 className="text-lg font-semibold">1. Submeter / Reenviar Estudo</h2>

            <div>
              <label className="block text-xs uppercase text-slate-400 mb-1">
                Código do Sujeito (subjectCode)
              </label>
              <input
                type="text"
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-slate-400 mb-1">
                  Modalidade (modality)
                </label>
                <input
                  type="text"
                  value={modality}
                  onChange={(e) => setModality(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs uppercase text-slate-400 mb-1">
                  Arquivo (fileName)
                </label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase text-slate-400 mb-1">
                Conteúdo Base para Hash SHA-256 (rawContent)
              </label>
              <input
                type="text"
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 text-sm font-medium cursor-pointer"
              >
                {loading ? 'Enviando...' : 'Enviar para Análise'}
              </button>

              <button
                type="button"
                onClick={loadDashboardData}
                className="rounded-lg border border-slate-700 hover:bg-slate-800 px-3 py-2 text-sm cursor-pointer"
              >
                Atualizar Listas
              </button>
            </div>
          </form>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            <h2 className="text-lg font-semibold">2. Último Retorno do Back-end</h2>

            {!lastResult ? (
              <p className="text-sm text-slate-400">
                Nenhum envio realizado nesta sessão ainda. Clique em{' '}
                <strong>Enviar para Análise</strong> para testar.
              </p>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Status:</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      lastResult.status === 'CACHED_REUSE'
                        ? 'bg-amber-950 text-amber-300 border border-amber-700'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                    }`}
                  >
                    {lastResult.status}
                  </span>
                  <span className="text-xs text-slate-400">
                    (cacheHit: {String(lastResult.cacheHit)})
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block text-xs">SHA-256:</span>
                  <code className="block break-all rounded bg-slate-950 p-2 text-xs text-cyan-300 border border-slate-800">
                    {lastResult.fileHashSha256}
                  </code>
                </div>

                <div className="text-xs text-slate-400">
                  Sujeito: <strong className="text-slate-200">{lastResult.subjectCode}</strong> |
                  Modalidade: <strong className="text-slate-200">{lastResult.modality}</strong> |
                  Arquivo: <strong className="text-slate-200">{lastResult.fileName}</strong>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-semibold">
              3. Estudos Registrados ({studies.length})
            </h2>

            {studies.length === 0 ? (
              <p className="text-sm text-slate-400">Sem estudos cadastrados.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {studies.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-1"
                  >
                    <div className="flex justify-between font-medium">
                      <span>
                        #{item.id} — {item.subjectCode} ({item.modality})
                      </span>
                      <span className="text-slate-400">{item.fileName}</span>
                    </div>
                    <div className="text-slate-400 break-all">
                      SHA-256: {item.fileHashSha256}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-3">
            <h2 className="text-lg font-semibold">
              4. Trilha de Auditoria ({auditLogs.length})
            </h2>

            {auditLogs.length === 0 ? (
              <p className="text-sm text-slate-400">Nenhum evento de auditoria ainda.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {auditLogs.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-1"
                  >
                    <div className="flex justify-between">
                      <span className="font-semibold text-blue-300">{log.action}</span>
                      <span className="text-slate-400">{log.subjectCode}</span>
                    </div>
                    <div className="text-slate-400 break-all">
                      Hash: {log.fileHashSha256}
                    </div>
                    <div className="text-[11px] text-slate-500">{log.timestamp}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}