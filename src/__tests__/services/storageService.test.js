import { describe, it, expect, beforeEach, vi } from 'vitest';
import { storageService } from '../../services/storageService.js';

describe('StorageService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('save', () => {
    it('deve salvar dados no localStorage', () => {
      const testData = { name: 'Test', value: 123 };
      
      const result = storageService.save('test', testData);
      
      expect(result).toBe(true);
      expect(localStorage.getItem('azwork_test')).toBe(JSON.stringify(testData));
    });

    it('deve lidar com erros de serialização', () => {
      const circularData = {};
      circularData.self = circularData;
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const result = storageService.save('circular', circularData);
      
      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao salvar dados:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });

  describe('load', () => {
    it('deve carregar dados do localStorage', () => {
      const testData = { name: 'Test', value: 123 };
      localStorage.setItem('azwork_test', JSON.stringify(testData));
      
      const result = storageService.load('test');
      
      expect(result).toEqual(testData);
    });

    it('deve retornar null para dados inexistentes', () => {
      const result = storageService.load('nonexistent');
      
      expect(result).toBeNull();
    });

    it('deve lidar com erros de desserialização', () => {
      localStorage.setItem('azwork_invalid', 'invalid json');
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const result = storageService.load('invalid');
      
      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Erro ao carregar dados:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });

  describe('remove', () => {
    it('deve remover dados do localStorage', () => {
      localStorage.setItem('azwork_test', 'test data');
      
      const result = storageService.remove('test');
      
      expect(result).toBe(true);
      expect(localStorage.getItem('azwork_test')).toBeNull();
    });

    it('deve retornar true mesmo que não exista', () => {
      const result = storageService.remove('nonexistent');
      
      expect(result).toBe(true);
    });
  });

  describe('clear', () => {
    it('deve limpar todos os dados com prefixo', () => {
      localStorage.setItem('azwork_test1', 'data1');
      localStorage.setItem('azwork_test2', 'data2');
      localStorage.setItem('other_data', 'data3');
      
      storageService.clear();
      
      expect(localStorage.getItem('azwork_test1')).toBeNull();
      expect(localStorage.getItem('azwork_test2')).toBeNull();
      expect(localStorage.getItem('other_data')).toBe('data3');
    });
  });

  describe('exists', () => {
    it('deve verificar se dados existem', () => {
      localStorage.setItem('azwork_test', 'data');
      
      expect(storageService.exists('test')).toBe(true);
      expect(storageService.exists('nonexistent')).toBe(false);
    });
  });

  describe('getAllKeys', () => {
    it('deve retornar todas as chaves com prefixo', () => {
      localStorage.setItem('azwork_test1', 'data1');
      localStorage.setItem('azwork_test2', 'data2');
      localStorage.setItem('other_data', 'data3');
      
      const keys = storageService.getAllKeys();
      
      expect(keys).toEqual(['test1', 'test2']);
      expect(keys).not.toContain('other_data');
    });
  });
});
