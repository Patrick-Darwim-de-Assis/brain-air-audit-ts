import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import * as crypto from 'crypto';

export interface StudyRecord {
  id: number;
  subjectCode: string;
  modality: string;
  fileName: string;
  fileHashSha256: string;
  status: 'PROCESSED' | 'CACHED_REUSE';
  cacheHit: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: number;
  action: 'STUDY_PROCESSED' | 'PIPELINE_CACHED_REUSE';
  subjectCode: string;
  fileHashSha256: string;
  timestamp: string;
}

@Controller()
export class StudiesController {
  // Armazenamento simples em memória para demonstração rápida
  private studies: StudyRecord[] = [];
  private auditLogs: AuditLog[] = [];

  // 1. Rota GET /health: verifica se o servidor está rodando
  @Get('health')
  getHealth() {
    return {
      status: 'ok',
      service: 'brain-air-audit-nestjs',
      timestamp: new Date().toISOString(),
    };
  }

  // 2. Rota POST /studies: recebe dados do estudo, calcula SHA-256 e verifica cache
  @Post('studies')
  @HttpCode(HttpStatus.OK)
  createOrReuseStudy(
    @Body()
    body: {
      subjectCode?: string;
      modality?: string;
      fileName?: string;
      rawContent?: string;
    },
  ) {
    const subjectCode = (body.subjectCode || 'sub-0001').trim();
    const modality = (body.modality || 'MRI_T1W').trim().toUpperCase();
    const fileName = (body.fileName || 'volume_t1w.nii.gz').trim();
    const rawContent = body.rawContent || `${subjectCode}:${modality}:${fileName}`;

    // Calcula a impressão digital SHA-256 usando o módulo nativo 'crypto' do Node.js
    const fileHashSha256 = crypto
      .createHash('sha256')
      .update(rawContent)
      .digest('hex');

    // Procura se já existe um estudo com exatamente o mesmo SHA-256 e modalidade
    const existing = this.studies.find(
      (item) => item.fileHashSha256 === fileHashSha256 && item.modality === modality,
    );

    const now = new Date().toISOString();

    if (existing) {
      // Se já existia, não reprocessa: marca CACHED_REUSE e registra no log de auditoria
      this.auditLogs.unshift({
        id: this.auditLogs.length + 1,
        action: 'PIPELINE_CACHED_REUSE',
        subjectCode,
        fileHashSha256,
        timestamp: now,
      });

      return {
        ...existing,
        status: 'CACHED_REUSE',
        cacheHit: true,
      };
    }

    // Se é inédito, salva o novo registro e grava log de processamento
    const newRecord: StudyRecord = {
      id: this.studies.length + 1,
      subjectCode,
      modality,
      fileName,
      fileHashSha256,
      status: 'PROCESSED',
      cacheHit: false,
      createdAt: now,
    };

    this.studies.unshift(newRecord);
    this.auditLogs.unshift({
      id: this.auditLogs.length + 1,
      action: 'STUDY_PROCESSED',
      subjectCode,
      fileHashSha256,
      timestamp: now,
    });

    return newRecord;
  }

  // 3. Rota GET /studies: lista os estudos cadastrados
  @Get('studies')
  listStudies() {
    return {
      count: this.studies.length,
      items: this.studies,
    };
  }

  // 4. Rota GET /audit-logs: lista a trilha de auditoria (processamentos e reaproveitamentos)
  @Get('audit-logs')
  listAuditLogs() {
    return {
      count: this.auditLogs.length,
      items: this.auditLogs,
    };
  }
}