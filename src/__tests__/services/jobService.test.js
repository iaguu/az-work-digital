import { describe, it, expect, beforeEach, vi } from 'vitest';
import { jobService } from '../../services/jobService.js';

describe('JobService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('getJobs', () => {
    it('deve retornar vagas mock quando não há dados salvos', () => {
      const jobs = jobService.getJobs();
      
      expect(jobs).toBeDefined();
      expect(Array.isArray(jobs)).toBe(true);
      expect(jobs.length).toBeGreaterThan(0);
      expect(jobs[0]).toHaveProperty('id');
      expect(jobs[0]).toHaveProperty('title');
      expect(jobs[0]).toHaveProperty('company');
    });

    it('deve retornar vagas salvas quando existirem', () => {
      const savedJobs = [
        { id: 1, title: 'Test Job', company: 'Test Company' }
      ];
      localStorage.setItem('azwork_jobs', JSON.stringify(savedJobs));
      
      const jobs = jobService.getJobs();
      
      expect(jobs).toEqual(savedJobs);
    });
  });

  describe('saveJobs', () => {
    it('deve salvar vagas no localStorage', () => {
      const jobs = [
        { id: 1, title: 'Test Job', company: 'Test Company' }
      ];
      
      const result = jobService.saveJobs(jobs);
      
      expect(result).toBe(true);
      expect(localStorage.getItem('azwork_jobs')).toBe(JSON.stringify(jobs));
    });
  });

  describe('getJobById', () => {
    it('deve retornar vaga por ID', () => {
      const jobs = jobService.getJobs();
      const firstJob = jobs[0];
      
      const foundJob = jobService.getJobById(firstJob.id);
      
      expect(foundJob).toEqual(firstJob);
    });

    it('deve retornar null para ID inexistente', () => {
      const foundJob = jobService.getJobById(99999);
      
      expect(foundJob).toBeNull();
    });
  });

  describe('addJob', () => {
    it('deve adicionar nova vaga', () => {
      const newJobData = {
        title: 'New Job',
        company: 'New Company',
        location: 'São Paulo, SP',
        salary: 'R$ 3.000,00'
      };
      
      const newJob = jobService.addJob(newJobData);
      
      expect(newJob).toBeDefined();
      expect(newJob.id).toBeDefined();
      expect(newJob.title).toBe(newJobData.title);
      expect(newJob.posted).toBeDefined();
      
      const allJobs = jobService.getJobs();
      expect(allJobs).toContainEqual(newJob);
    });
  });

  describe('updateJob', () => {
    it('deve atualizar vaga existente', () => {
      const jobs = jobService.getJobs();
      const firstJob = jobs[0];
      const updates = { title: 'Updated Title' };
      
      const updatedJob = jobService.updateJob(firstJob.id, updates);
      
      expect(updatedJob).toBeDefined();
      expect(updatedJob.title).toBe('Updated Title');
      expect(updatedJob.company).toBe(firstJob.company); // outros campos mantidos
    });

    it('deve retornar null para ID inexistente', () => {
      const result = jobService.updateJob(99999, { title: 'Updated' });
      
      expect(result).toBeNull();
    });
  });

  describe('removeJob', () => {
    it('deve remover vaga existente', () => {
      const jobs = jobService.getJobs();
      const firstJob = jobs[0];
      const initialCount = jobs.length;
      
      const result = jobService.removeJob(firstJob.id);
      
      expect(result).toBe(true);
      
      const remainingJobs = jobService.getJobs();
      expect(remainingJobs.length).toBe(initialCount - 1);
      expect(remainingJobs).not.toContainEqual(firstJob);
    });
  });

  describe('applyToJob', () => {
    it('deve adicionar candidatura à vaga', () => {
      const applicationData = {
        name: 'John Doe',
        email: 'john@example.com',
        phone: '11999999999'
      };
      
      const application = jobService.applyToJob(1, applicationData);
      
      expect(application).toBeDefined();
      expect(application.id).toBeDefined();
      expect(application.jobId).toBe(1);
      expect(application.name).toBe('John Doe');
      expect(application.status).toBe('pending');
      expect(application.appliedAt).toBeDefined();
    });
  });

  describe('getApplications', () => {
    it('deve retornar lista vazia quando não há candidaturas', () => {
      const applications = jobService.getApplications();
      
      expect(applications).toEqual([]);
    });

    it('deve retornar candidaturas salvas', () => {
      const mockApplications = [
        { id: 1, jobId: 1, name: 'John Doe' }
      ];
      localStorage.setItem('azwork_applications', JSON.stringify(mockApplications));
      
      const applications = jobService.getApplications();
      
      expect(applications).toEqual(mockApplications);
    });
  });

  describe('getApplicationsByJob', () => {
    it('deve filtrar candidaturas por vaga', () => {
      const applicationData = {
        name: 'John Doe',
        email: 'john@example.com'
      };
      
      jobService.applyToJob(1, applicationData);
      jobService.applyToJob(2, applicationData);
      
      const job1Applications = jobService.getApplicationsByJob(1);
      const job2Applications = jobService.getApplicationsByJob(2);
      
      expect(job1Applications.length).toBe(1);
      expect(job1Applications[0].jobId).toBe(1);
      
      expect(job2Applications.length).toBe(1);
      expect(job2Applications[0].jobId).toBe(2);
    });
  });

  describe('updateApplicationStatus', () => {
    it('deve atualizar status da candidatura', () => {
      const applicationData = { name: 'John Doe' };
      const application = jobService.applyToJob(1, applicationData);
      
      const updatedApplication = jobService.updateApplicationStatus(application.id, 'approved');
      
      expect(updatedApplication).toBeDefined();
      expect(updatedApplication.status).toBe('approved');
      expect(updatedApplication.updatedAt).toBeDefined();
    });
  });

  describe('getStats', () => {
    it('deve retornar estatísticas corretas', () => {
      const applicationData = { name: 'John Doe' };
      
      jobService.applyToJob(1, applicationData);
      jobService.applyToJob(2, applicationData);
      
      const stats = jobService.getStats();
      
      expect(stats.totalJobs).toBeGreaterThan(0);
      expect(stats.totalApplications).toBe(2);
      expect(stats.pendingApplications).toBe(2);
      expect(stats.approvedApplications).toBe(0);
      expect(stats.rejectedApplications).toBe(0);
      expect(stats.jobsByCategory).toBeDefined();
    });
  });
});
