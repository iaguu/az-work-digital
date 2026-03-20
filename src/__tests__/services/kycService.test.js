import { describe, it, expect, beforeEach, vi } from 'vitest';
import { kycService } from '../../services/kycService.js';

describe('KycService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('saveKycData', () => {
    it('deve salvar dados KYC completos', () => {
      const kycData = {
        personalInfo: { name: 'John Doe', email: 'john@example.com' },
        cardData: {
          number: '4111 1111 1111 1111',
          name: 'John Doe',
          expiry: '12/25',
          cvv: '123',
          cpf: '123.456.789-09'
        }
      };
      
      const savedKyc = kycService.saveKycData(kycData);
      
      expect(savedKyc).toBeDefined();
      expect(savedKyc.id).toBeDefined();
      expect(savedKyc.kycDate).toBeDefined();
      expect(savedKyc.kycCompleted).toBe(true);
      expect(savedKyc.personalInfo).toEqual(kycData.personalInfo);
      expect(savedKyc.cardData).toEqual(kycData.cardData);
      
      // Verifica se foi salvo no localStorage
      const allKyc = kycService.getAllKycData();
      expect(allKyc).toContainEqual(savedKyc);
      
      // Verifica se dados da aplicação foram salvos
      const appData = kycService.getApplicationData();
      expect(appData).toEqual(kycData);
    });
  });

  describe('getAllKycData', () => {
    it('deve retornar array vazio quando não há dados', () => {
      const data = kycService.getAllKycData();
      expect(data).toEqual([]);
    });

    it('deve retornar todos os dados KYC salvos', () => {
      const kycData1 = { personalInfo: { name: 'John Doe' } };
      const kycData2 = { personalInfo: { name: 'Jane Smith' } };
      
      kycService.saveKycData(kycData1);
      kycService.saveKycData(kycData2);
      
      const allData = kycService.getAllKycData();
      expect(allData.length).toBe(2);
      expect(allData[0].personalInfo.name).toBe('John Doe');
      expect(allData[1].personalInfo.name).toBe('Jane Smith');
    });
  });

  describe('getKycById', () => {
    it('deve retornar KYC por ID', () => {
      const kycData = { personalInfo: { name: 'John Doe' } };
      const savedKyc = kycService.saveKycData(kycData);
      
      const foundKyc = kycService.getKycById(savedKyc.id);
      
      expect(foundKyc).toEqual(savedKyc);
    });

    it('deve retornar null para ID inexistente', () => {
      const foundKyc = kycService.getKycById(99999);
      expect(foundKyc).toBeNull();
    });
  });

  describe('getKycByCpf', () => {
    it('deve retornar KYC por CPF', () => {
      const kycData = {
        personalInfo: { name: 'John Doe' },
        cardData: { cpf: '123.456.789-09' }
      };
      kycService.saveKycData(kycData);
      
      const foundKyc = kycService.getKycByCpf('123.456.789-09');
      
      expect(foundKyc).toBeDefined();
      expect(foundKyc.cardData.cpf).toBe('123.456.789-09');
    });

    it('deve retornar null para CPF inexistente', () => {
      const foundKyc = kycService.getKycByCpf('999.999.999-99');
      expect(foundKyc).toBeNull();
    });
  });

  describe('validateCardData', () => {
    it('deve validar dados completos do cartão', () => {
      // Criar data futura válida (ano 2035)
      const validCardData = {
        number: '4111 1111 1111 1111',
        name: 'John Doe',
        expiry: '12/35',
        cvv: '123',
        cpf: '123.456.789-09'
      };
      
      const errors = kycService.validateCardData(validCardData);
      expect(errors).toEqual([]);
    });

    it('deve retornar erros para dados inválidos', () => {
      const invalidCardData = {
        number: '123',
        name: '',
        expiry: '13/25',
        cvv: '12',
        cpf: '123'
      };
      
      const errors = kycService.validateCardData(invalidCardData);
      
      expect(errors).toContain('Número do cartão inválido');
      expect(errors).toContain('Nome do titular é obrigatório');
      expect(errors).toContain('Data de validade inválida');
      expect(errors).toContain('CVV deve ter 3 ou 4 dígitos');
      expect(errors).toContain('CPF inválido');
    });
  });

  describe('validateCardNumber', () => {
    it('deve validar número de cartão válido', () => {
      expect(kycService.validateCardNumber('4111 1111 1111 1111')).toBe(true);
      expect(kycService.validateCardNumber('4012888888881881')).toBe(true);
    });

    it('deve rejeitar número de cartão inválido', () => {
      expect(kycService.validateCardNumber('1234 5678 9012 3456')).toBe(false);
      expect(kycService.validateCardNumber('123')).toBe(false);
      expect(kycService.validateCardNumber('abcd efgh ijkl mnop')).toBe(false);
    });
  });

  describe('validateExpiry', () => {
    it('deve validar data futura', () => {
      // Usar ano 2035 para garantir que seja futuro
      expect(kycService.validateExpiry('12/35')).toBe(true);
    });

    it('deve rejeitar data passada', () => {
      expect(kycService.validateExpiry('01/20')).toBe(false);
    });

    it('deve rejeitar formato inválido', () => {
      expect(kycService.validateExpiry('13/25')).toBe(false);
      expect(kycService.validateExpiry('00/25')).toBe(false);
      expect(kycService.validateExpiry('12/2')).toBe(false);
    });
  });

  describe('validateCPF', () => {
    it('deve validar CPF válido', () => {
      expect(kycService.validateCPF('123.456.789-09')).toBe(true);
      expect(kycService.validateCPF('12345678909')).toBe(true);
    });

    it('deve rejeitar CPF inválido', () => {
      expect(kycService.validateCPF('111.111.111-11')).toBe(false);
      expect(kycService.validateCPF('123.456.789')).toBe(false);
      expect(kycService.validateCPF('123456789012')).toBe(false);
    });
  });

  describe('formatCardNumber', () => {
    it('deve formatar número do cartão', () => {
      expect(kycService.formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
      expect(kycService.formatCardNumber('4111 1111 1111 1111')).toBe('4111 1111 1111 1111');
    });
  });

  describe('formatCPF', () => {
    it('deve formatar CPF', () => {
      expect(kycService.formatCPF('12345678909')).toBe('123.456.789-09');
      expect(kycService.formatCPF('123.456.789-09')).toBe('123.456.789-09');
    });

    it('deve retornar original se inválido', () => {
      expect(kycService.formatCPF('123456789')).toBe('123456789');
    });
  });

  describe('formatExpiry', () => {
    it('deve formatar data de validade', () => {
      expect(kycService.formatExpiry('1225')).toBe('12/25');
      expect(kycService.formatExpiry('12/25')).toBe('12/25');
    });

    it('deve formatar parcialmente', () => {
      expect(kycService.formatExpiry('1')).toBe('1');
      expect(kycService.formatExpiry('12')).toBe('12');
      expect(kycService.formatExpiry('1225')).toBe('12/25');
    });
  });

  describe('getKycStats', () => {
    it('deve retornar estatísticas corretas', () => {
      const kycData = { personalInfo: { name: 'John Doe' } };
      kycService.saveKycData(kycData);
      
      const stats = kycService.getKycStats();
      
      expect(stats.totalKyc).toBe(1);
      expect(stats.completedToday).toBe(1);
      expect(stats.completedThisWeek).toBe(1);
      expect(stats.completedThisMonth).toBe(1);
    });
  });

  describe('cleanupOldData', () => {
    it('deve limpar dados antigos', () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 40);
      
      // Simula dado antigo
      const oldKyc = {
        id: 1,
        personalInfo: { name: 'Old User' },
        kycDate: oldDate.toISOString()
      };
      
      localStorage.setItem('azwork_kycDatabase', JSON.stringify([oldKyc]));
      
      const result = kycService.cleanupOldData(30);
      
      expect(result).toBe(true);
      
      const remainingData = kycService.getAllKycData();
      expect(remainingData.length).toBe(0);
    });
  });
});
