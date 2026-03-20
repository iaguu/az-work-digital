import { storageService } from './storageService.js';

// KYC Service - Gerenciamento de dados de verificação
export class KycService {
  constructor() {
    this.kycKey = 'kycDatabase';
    this.applicationKey = 'applicationData';
  }

  // Salvar dados KYC completos
  saveKycData(kycData) {
    const existingData = this.getAllKycData();
    const newKyc = {
      ...kycData,
      id: Date.now(),
      kycDate: new Date().toISOString(),
      kycCompleted: true
    };
    
    existingData.push(newKyc);
    const saved = storageService.save(this.kycKey, existingData);
    
    if (saved) {
      // Também salva como dados atuais da aplicação
      storageService.save(this.applicationKey, kycData);
    }
    
    return saved ? newKyc : null;
  }

  // Obter todos os dados KYC
  getAllKycData() {
    return storageService.load(this.kycKey) || [];
  }

  // Obter dados KYC por ID
  getKycById(id) {
    const allData = this.getAllKycData();
    return allData.find(kyc => kyc.id === parseInt(id)) || null;
  }

  // Obter dados KYC por CPF
  getKycByCpf(cpf) {
    const allData = this.getAllKycData();
    return allData.find(kyc => kyc.cardData?.cpf === cpf) || null;
  }

  // Salvar dados temporários da aplicação
  saveApplicationData(data) {
    return storageService.save(this.applicationKey, data);
  }

  // Obter dados temporários da aplicação
  getApplicationData() {
    return storageService.load(this.applicationKey);
  }

  // Limpar dados temporários da aplicação
  clearApplicationData() {
    return storageService.remove(this.applicationKey);
  }

  // Validar dados do cartão
  validateCardData(cardData) {
    const errors = [];
    
    // Validação do número do cartão
    if (!cardData.number) {
      errors.push('Número do cartão é obrigatório');
    } else if (!this.validateCardNumber(cardData.number)) {
      errors.push('Número do cartão inválido');
    }
    
    // Validação do nome
    if (!cardData.name || cardData.name.trim().length < 3) {
      errors.push('Nome do titular é obrigatório');
    }
    
    // Validação da validade
    if (!cardData.expiry) {
      errors.push('Data de validade é obrigatória');
    } else if (!this.validateExpiry(cardData.expiry)) {
      errors.push('Data de validade inválida');
    }
    
    // Validação do CVV
    if (!cardData.cvv) {
      errors.push('CVV é obrigatório');
    } else if (!/^\d{3,4}$/.test(cardData.cvv)) {
      errors.push('CVV deve ter 3 ou 4 dígitos');
    }
    
    // Validação do CPF
    if (!cardData.cpf) {
      errors.push('CPF é obrigatório');
    } else if (!this.validateCPF(cardData.cpf)) {
      errors.push('CPF inválido');
    }
    
    return errors;
  }

  // Validar número do cartão (algoritmo de Luhn)
  validateCardNumber(number) {
    const cleanNumber = number.replace(/\s/g, '');
    
    if (!/^\d+$/.test(cleanNumber)) return false;
    if (cleanNumber.length < 13 || cleanNumber.length > 19) return false;
    
    let sum = 0;
    let doubleUp = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber.charAt(i), 10);
      
      if (doubleUp) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      doubleUp = !doubleUp;
    }
    
    return sum % 10 === 0;
  }

  // Validar data de validade
  validateExpiry(expiry) {
    const match = expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!match) return false;
    
    const [, month, year] = match;
    const currentYear = new Date().getFullYear();
    const expiryYear = parseInt(year);
    const expiryMonth = parseInt(month);
    
    // Se o ano for menor que 100, assume que é 2000 + ano
    const fullExpiryYear = expiryYear < 100 ? 2000 + expiryYear : expiryYear;
    
    const expiryDate = new Date(fullExpiryYear, expiryMonth - 1, 1);
    const now = new Date();
    
    // Verificar se a data é futura
    return expiryDate > now;
  }

  // Validar CPF
  validateCPF(cpf) {
    const cleanCpf = cpf.replace(/\D/g, '');
    
    if (cleanCpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cleanCpf)) return false;
    
    let sum = 0;
    let remainder;
    
    // Validação do primeiro dígito
    for (let i = 1; i <= 9; i++) {
      sum += parseInt(cleanCpf.substring(i - 1, i)) * (11 - i);
    }
    
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCpf.substring(9, 10))) return false;
    
    // Validação do segundo dígito
    sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum += parseInt(cleanCpf.substring(i - 1, i)) * (12 - i);
    }
    
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cleanCpf.substring(10, 11))) return false;
    
    return true;
  }

  // Formatar número do cartão
  formatCardNumber(number) {
    const cleanNumber = number.replace(/\D/g, '');
    const groups = cleanNumber.match(/.{1,4}/g) || [];
    return groups.join(' ');
  }

  // Formatar CPF
  formatCPF(cpf) {
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) return cpf;
    
    return cleanCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  // Formatar data de validade
  formatExpiry(expiry) {
    const cleanExpiry = expiry.replace(/\D/g, '');
    if (cleanExpiry.length >= 2) {
      const month = cleanExpiry.substring(0, 2);
      const year = cleanExpiry.substring(2, 4);
      return year ? `${month}/${year}` : month;
    }
    return cleanExpiry;
  }

  // Estatísticas KYC
  getKycStats() {
    const allData = this.getAllKycData();
    
    return {
      totalKyc: allData.length,
      completedToday: allData.filter(kyc => {
        const kycDate = new Date(kyc.kycDate).toDateString();
        const today = new Date().toDateString();
        return kycDate === today;
      }).length,
      completedThisWeek: allData.filter(kyc => {
        const kycDate = new Date(kyc.kycDate);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return kycDate >= weekAgo;
      }).length,
      completedThisMonth: allData.filter(kyc => {
        const kycDate = new Date(kyc.kycDate);
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return kycDate >= monthAgo;
      }).length
    };
  }

  // Limpar dados antigos (opcional)
  cleanupOldData(daysOld = 30) {
    const allData = this.getAllKycData();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    const filteredData = allData.filter(kyc => {
      return new Date(kyc.kycDate) >= cutoffDate;
    });
    
    return storageService.save(this.kycKey, filteredData);
  }
}

// Instância única do serviço
export const kycService = new KycService();
